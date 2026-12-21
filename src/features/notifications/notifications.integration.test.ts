// @vitest-environment node
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Database from "../../server/db";
import {
  accounts,
  kitchens,
  meals,
  menuDays,
  menuItems,
  notificationOutbox,
  orders,
} from "../../server/db/schema";
import { openTestDatabase } from "../../test/postgres";
import type * as Ordering from "../orders";
import type * as Notifications from "./index";
import { createConsoleTransport } from "./notifications.transport";

const databaseUrl = process.env.TEST_DATABASE_URL;
const customer = { id: randomUUID(), role: "user" as const };
const admin = { id: randomUUID(), role: "admin" as const };

describe.skipIf(!databaseUrl)("transactional notification outbox (PostgreSQL)", () => {
  let database: typeof Database;
  let ordering: typeof Ordering;
  let notifications: typeof Notifications;
  let testDatabase: Awaited<ReturnType<typeof openTestDatabase>>;
  let dayId: string;
  let itemId: string;

  beforeAll(async () => {
    testDatabase = await openTestDatabase(databaseUrl);
    database = testDatabase.database;
    ordering = await import("../orders");
    notifications = await import("./index");
    await database.db.insert(accounts).values([
      { ...customer, name: "Customer" },
      { ...admin, name: "Administrator" },
    ]);
    const kitchenId = randomUUID();
    const mealId = randomUUID();
    dayId = randomUUID();
    itemId = randomUUID();
    await database.db.insert(kitchens).values({ id: kitchenId, name: "Kitchen" });
    await database.db.insert(meals).values({
      id: mealId,
      kitchenId,
      name: "Pasta",
      description: "Meal",
      ingredients: "Pasta",
      allergens: [],
    });
    await database.db
      .insert(menuDays)
      .values({ id: dayId, kitchenId, collectionDate: "2099-12-01", capacity: 100 });
    await database.db
      .insert(menuItems)
      .values({ id: itemId, dayId, mealId, capacity: 100, priceCents: 1000, published: true });
  });

  beforeEach(async () => {
    // This suite exclusively owns its generated test database.
    await database.db.delete(notificationOutbox);
  });

  afterAll(() => testDatabase?.dispose());

  async function confirm() {
    const request = {
      dayId,
      channel: "online",
      idempotencyKey: randomUUID(),
      contactEmail: "customer@example.test",
      lines: [{ menuItemId: itemId, quantity: 1, expectedPriceCents: 1000 }],
    };
    const order = await ordering.confirmOrder(customer, request);
    const [notification] = await database.db
      .select()
      .from(notificationOutbox)
      .where(eq(notificationOutbox.orderId, order.id));
    if (!notification) {
      throw new Error("The confirmation did not enqueue a notification.");
    }
    return { order, notification, request };
  }

  async function record(id: string) {
    const [row] = await database.db
      .select()
      .from(notificationOutbox)
      .where(eq(notificationOutbox.id, id));
    return row;
  }

  it("commits an order and one immutable notification together; duplicate confirmation does not enqueue twice", async () => {
    const { order, notification, request } = await confirm();
    const replay = await ordering.confirmOrder(customer, request);
    expect(replay).toEqual(order);
    expect(
      await database.db
        .select()
        .from(notificationOutbox)
        .where(eq(notificationOutbox.orderId, order.id)),
    ).toHaveLength(1);
    expect(notification).toMatchObject({
      orderId: order.id,
      status: "pending",
      recipient: "customer@example.test",
      attempts: 0,
    });
    expect(notification.body).toContain("Pasta");

    const failed = {
      ...request,
      idempotencyKey: randomUUID(),
      lines: [{ menuItemId: itemId, quantity: 101, expectedPriceCents: 1000 }],
    };
    await expect(ordering.confirmOrder(customer, failed)).rejects.toThrow(
      "Daily capacity would be exceeded.",
    );
    expect(
      await database.db
        .select()
        .from(orders)
        .where(eq(orders.idempotencyKey, failed.idempotencyKey)),
    ).toEqual([]);
    expect(await database.db.select().from(notificationOutbox)).toHaveLength(1);
  });

  it("rolls back both the order and notification when the outer transaction fails", async () => {
    const id = randomUUID();
    const failure = new Error("Later operation failed");
    await expect(
      database.withTransaction(async (tx) => {
        await tx.insert(orders).values({
          id,
          customerId: customer.id,
          createdBy: customer.id,
          dayId,
          channel: "online",
          idempotencyKey: randomUUID(),
          requestHash: "fixture",
          contactEmail: "customer@example.test",
        });
        await notifications.enqueueNotification(tx, {
          orderId: id,
          recipient: "customer@example.test",
          subject: "Confirmation",
          body: "Order details",
        });
        throw failure;
      }),
    ).rejects.toBe(failure);
    expect(await database.db.select().from(orders).where(eq(orders.id, id))).toEqual([]);
    expect(
      await database.db.select().from(notificationOutbox).where(eq(notificationOutbox.orderId, id)),
    ).toEqual([]);
  });

  it("claims once across concurrent workers and delivers outside the claim transaction", async () => {
    const { notification, order } = await confirm();
    const send = vi.fn<Notifications.NotificationTransport["send"]>(async () => {
      // A separate transaction can lock the outbox row only after the claim commits.
      await database.withTransaction((tx) =>
        tx
          .select()
          .from(notificationOutbox)
          .where(eq(notificationOutbox.id, notification.id))
          .for("update", { noWait: true }),
      );
      expect(await ordering.getOrder(customer, order.id)).toMatchObject({ status: "confirmed" });
      return { status: "sent" };
    });
    await Promise.all([
      notifications.processNextNotification({ send }),
      notifications.processNextNotification({ send }),
    ]);
    expect(send).toHaveBeenCalledTimes(1);
    expect(await record(notification.id)).toMatchObject({
      status: "sent",
      attempts: 1,
      claimToken: null,
    });
  });

  it("backs off after transient failure, preserves order acceptance, and reuses the delivery identity", async () => {
    const { notification, order } = await confirm();
    const send = vi
      .fn<Notifications.NotificationTransport["send"]>()
      .mockResolvedValueOnce({ status: "retry" })
      .mockResolvedValueOnce({ status: "sent" });
    await notifications.processNextNotification({ send });
    expect(await record(notification.id)).toMatchObject({
      status: "pending",
      attempts: 1,
      failureReason: "transient_failure",
    });
    expect(await notifications.processNextNotification({ send })).toBeUndefined();
    await database.db
      .update(notificationOutbox)
      .set({ availableAt: sql`clock_timestamp() - interval '1 second'` })
      .where(eq(notificationOutbox.id, notification.id));
    await notifications.processNextNotification({ send });
    expect(send.mock.calls.map(([message]) => message.deliveryId)).toEqual([
      notification.id,
      notification.id,
    ]);
    expect(await record(notification.id)).toMatchObject({ status: "sent", attempts: 2 });
    expect(await ordering.getOrder(customer, order.id)).toMatchObject({
      status: "confirmed",
      totalCents: 1000n,
    });
  });

  it("recovers an abandoned claim and fences a stale worker completion", async () => {
    const { notification } = await confirm();
    const abandoned = await notifications.claimNotification();
    if (!abandoned) {
      throw new Error("Expected a claim.");
    }
    await database.db
      .update(notificationOutbox)
      .set({ leaseUntil: sql`clock_timestamp() - interval '1 second'` })
      .where(eq(notificationOutbox.id, notification.id));
    const replacement = await notifications.claimNotification();
    if (!replacement) {
      throw new Error("Expected replacement claim.");
    }
    expect(replacement.id).toBe(abandoned.id);
    expect(replacement.claimToken).not.toBe(abandoned.claimToken);
    expect(await notifications.completeNotification(abandoned, { status: "sent" })).toBeUndefined();
    expect(await notifications.completeNotification(replacement, { status: "sent" })).toBe("sent");
    expect(await record(notification.id)).toMatchObject({ attempts: 2, status: "sent" });
  });

  it("exhausts retries and supports idempotent administrator correction and resend", async () => {
    const { order, notification } = await confirm();
    const send = vi
      .fn<Notifications.NotificationTransport["send"]>()
      .mockResolvedValue({ status: "retry" });
    for (let attempt = 0; attempt < 5; attempt++) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- Exercise persisted successive attempts.
      await notifications.processNextNotification({ send });
      // oxlint-disable-next-line eslint/no-await-in-loop -- Advance the existing scheduled attempt without waiting.
      await database.db
        .update(notificationOutbox)
        .set({ availableAt: sql`clock_timestamp() - interval '1 second'` })
        .where(eq(notificationOutbox.id, notification.id));
    }
    expect(await record(notification.id)).toMatchObject({
      status: "failed",
      attempts: 5,
      failureReason: "attempts_exhausted",
    });
    expect(await notifications.processNextNotification({ send })).toBeUndefined();
    const input = { notificationId: notification.id, recipient: "corrected@example.test" };
    await expect(ordering.resendOrderConfirmation(customer, input)).rejects.toMatchObject({
      code: "forbidden",
    });
    const [left, right] = await Promise.all([
      ordering.resendOrderConfirmation(admin, input),
      ordering.resendOrderConfirmation(admin, input),
    ]);
    expect(left).toBe(right);
    const statuses = await ordering.getOrderNotificationStatuses(admin, order.id);
    expect(statuses.map((entry) => entry.status)).toEqual(["failed", "pending"]);
    expect(statuses[0]).not.toHaveProperty("recipient");
    expect(() => ordering.getOrderNotificationStatuses(customer, order.id)).toThrow(
      "Administrator access is required.",
    );
    expect(await record(left)).toMatchObject({
      status: "pending",
      recipient: "corrected@example.test",
      replacesId: notification.id,
    });
    expect(await ordering.getOrder(customer, order.id)).toMatchObject({
      status: "confirmed",
      totalCents: 1000n,
      contactEmail: "corrected@example.test",
    });
  });

  it("marks an abandoned final claim uncertain and requires deliberate recovery", async () => {
    const { notification } = await confirm();
    await database.db
      .update(notificationOutbox)
      .set({ attempts: 4 })
      .where(eq(notificationOutbox.id, notification.id));
    expect(await notifications.claimNotification()).toMatchObject({ attempts: 5 });
    await database.db
      .update(notificationOutbox)
      .set({ leaseUntil: sql`clock_timestamp() - interval '1 second'` })
      .where(eq(notificationOutbox.id, notification.id));
    expect(await notifications.claimNotification()).toBeUndefined();
    expect(await record(notification.id)).toMatchObject({
      status: "uncertain",
      failureReason: "abandoned_final_attempt",
    });
    const input = { notificationId: notification.id, recipient: "customer@example.test" };
    await expect(ordering.resendOrderConfirmation(admin, input)).rejects.toMatchObject({
      code: "invalid_selection",
    });
    const replacement = await ordering.resendOrderConfirmation(admin, {
      ...input,
      confirmUncertain: true,
    });
    expect(await record(replacement)).toMatchObject({
      status: "pending",
      replacesId: notification.id,
    });
  });

  it("removes old terminal content while preserving pending content and delivery metadata", async () => {
    const { notification } = await confirm();
    const transport: Notifications.NotificationTransport = {
      send: async () => ({ status: "sent" }),
    };
    await notifications.processNextNotification(transport);
    await database.db
      .update(notificationOutbox)
      .set({ terminalAt: sql`clock_timestamp() - interval '31 days'` })
      .where(eq(notificationOutbox.id, notification.id));
    const next = await confirm();
    await notifications.pruneNotificationContent();
    expect(await record(notification.id)).toMatchObject({
      status: "sent",
      recipient: null,
      subject: null,
      body: null,
      attempts: 1,
    });
    expect(await record(next.notification.id)).toMatchObject({
      status: "pending",
      recipient: "customer@example.test",
    });
  });
});

it("prints a development preview without the recipient address and rejects the production console transport", async () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  try {
    const transport = createConsoleTransport("development");
    const result = await transport.send(
      {
        deliveryId: "fixture",
        recipient: "private@example.test",
        subject: "Subject",
        body: "Preview body",
      },
      new AbortController().signal,
    );
    expect(result).toEqual({ status: "sent" });
    expect(log).toHaveBeenCalledWith(expect.stringContaining("Preview body"));
    expect(log).not.toHaveBeenCalledWith(expect.stringContaining("private@example.test"));
    expect(() => createConsoleTransport("production")).toThrow(
      "The console notification transport is available only in development and test.",
    );
  } finally {
    log.mockRestore();
  }
});
