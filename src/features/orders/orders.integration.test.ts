// @vitest-environment node
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import type * as Database from "../../server/db";
import {
  accounts,
  kitchens,
  meals,
  menuDays,
  menuItems,
  orderEdits,
  orderLines,
  orders,
} from "../../server/db/schema";
import type * as Ordering from "./index";
import type * as Menu from "../menu";

const databaseUrl = process.env.TEST_DATABASE_URL;
const customer = { id: randomUUID(), role: "user" as const };
const otherCustomer = { id: randomUUID(), role: "user" as const };
const admin = { id: randomUUID(), role: "admin" as const };

function request(dayId: string, menuItemId: string, quantity = 1) {
  return {
    dayId,
    channel: "online",
    idempotencyKey: randomUUID(),
    contactEmail: "customer@example.test",
    lines: [{ menuItemId, quantity, expectedPriceCents: 1000 }],
  };
}

function expectOneSuccessfulOperation(outcomes: PromiseSettledResult<unknown>[], failure: object) {
  expect(outcomes.map((outcome) => outcome.status).toSorted()).toEqual(["fulfilled", "rejected"]);
  const rejected = outcomes.find((outcome) => outcome.status === "rejected");
  expect(rejected?.reason).toMatchObject(failure);
}

describe.skipIf(!databaseUrl)("atomic ordering (PostgreSQL)", () => {
  let database: typeof Database;
  let ordering: typeof Ordering;
  let menu: typeof Menu;
  const kitchenIds: string[] = [];
  const dayIds: string[] = [];

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", databaseUrl);
    database = await import("../../server/db");
    ordering = await import("./index");
    menu = await import("../menu");
    await database.db.insert(accounts).values([
      { ...customer, name: "Customer" },
      { ...otherCustomer, name: "Other customer" },
      { ...admin, name: "Admin" },
    ]);
  });

  afterAll(async () => {
    try {
      if (database && dayIds.length) {
        const ids = await database.db
          .select({ id: orders.id })
          .from(orders)
          .where(inArray(orders.dayId, dayIds));
        const orderIds = ids.map((row) => row.id);
        if (orderIds.length) {
          await database.db.delete(orderEdits).where(inArray(orderEdits.orderId, orderIds));
          await database.db.delete(orderLines).where(inArray(orderLines.orderId, orderIds));
          await database.db.delete(orders).where(inArray(orders.id, orderIds));
        }
        await database.db.delete(menuItems).where(inArray(menuItems.dayId, dayIds));
        await database.db.delete(menuDays).where(inArray(menuDays.id, dayIds));
        await database.db.delete(meals).where(inArray(meals.kitchenId, kitchenIds));
        await database.db.delete(kitchens).where(inArray(kitchens.id, kitchenIds));
      }
      await database?.db
        .delete(accounts)
        .where(inArray(accounts.id, [customer.id, otherCustomer.id, admin.id]));
    } finally {
      await database?.db.$client.end();
      vi.unstubAllEnvs();
    }
  });

  async function fixture(dayCapacity: number, itemCapacity: number, date = "2099-12-01") {
    const kitchenId = randomUUID();
    const dayId = randomUUID();
    kitchenIds.push(kitchenId);
    dayIds.push(dayId);
    await database.db.insert(kitchens).values({ id: kitchenId, name: "Kitchen" });
    await database.db
      .insert(menuDays)
      .values({ id: dayId, kitchenId, collectionDate: date, capacity: dayCapacity });
    const first = randomUUID();
    const second = randomUUID();
    const itemIds = [first, second];
    for (const id of itemIds) {
      const mealId = randomUUID();
      // oxlint-disable-next-line eslint/no-await-in-loop -- The offering references its meal.
      await database.db.insert(meals).values({
        id: mealId,
        kitchenId,
        name: "Meal",
        description: "Good meal",
        ingredients: "Rice",
        allergens: [],
      });
      // oxlint-disable-next-line eslint/no-await-in-loop -- Seed each menu offering after its meal.
      await database.db
        .insert(menuItems)
        .values({ id, dayId, mealId, capacity: itemCapacity, priceCents: 1000, published: true });
    }
    return { dayId, first, second };
  }

  async function sold(dayId: string) {
    const [day] = await database.db
      .select({ sold: menuDays.sold })
      .from(menuDays)
      .where(eq(menuDays.id, dayId));
    return day?.sold;
  }

  it("accepts one of two concurrent orders for the last meal portion", async () => {
    const { dayId, first } = await fixture(5, 1);
    const outcomes = await Promise.allSettled([
      ordering.confirmOrder(customer, request(dayId, first)),
      ordering.confirmOrder(otherCustomer, request(dayId, first)),
    ]);
    expectOneSuccessfulOperation(outcomes, { name: "MenuCapacityError" });
    expect(await sold(dayId)).toBe(1);
    expect(await database.db.select().from(orders).where(eq(orders.dayId, dayId))).toHaveLength(1);
  });

  it("enforces shared daily capacity across menu offerings and telephone orders", async () => {
    const { dayId, first, second } = await fixture(1, 5);
    const outcomes = await Promise.allSettled([
      ordering.confirmOrder(customer, request(dayId, first)),
      ordering.confirmOrder(admin, {
        ...request(dayId, second),
        channel: "telephone",
        customerId: otherCustomer.id,
      }),
    ]);
    expectOneSuccessfulOperation(outcomes, { name: "MenuCapacityError" });
    expect(await sold(dayId)).toBe(1);
  });

  it("replays a concurrent confirmation once and rejects mismatched payloads", async () => {
    const { dayId, first } = await fixture(5, 5);
    const input = request(dayId, first);
    const [left, right] = await Promise.all([
      ordering.confirmOrder(customer, input),
      ordering.confirmOrder(customer, input),
    ]);
    expect(left).toEqual(right);
    expect(await sold(dayId)).toBe(1);
    await expect(
      ordering.confirmOrder(customer, {
        ...input,
        lines: [{ menuItemId: first, quantity: 2, expectedPriceCents: 1000 }],
      }),
    ).rejects.toMatchObject({ code: "idempotency_conflict" });
  });

  it("rolls back a multi-line order when an offering is unavailable", async () => {
    const { dayId, first, second } = await fixture(5, 1);
    await expect(
      ordering.confirmOrder(customer, {
        ...request(dayId, first),
        lines: [
          { menuItemId: first, quantity: 1, expectedPriceCents: 1000 },
          { menuItemId: second, quantity: 2, expectedPriceCents: 1000 },
        ],
      }),
    ).rejects.toThrow("Meal capacity would be exceeded.");
    expect(await sold(dayId)).toBe(0);
    expect(await database.db.select().from(orders).where(eq(orders.dayId, dayId))).toEqual([]);
    expect(
      await database.db
        .select({ sold: menuItems.sold })
        .from(menuItems)
        .where(eq(menuItems.dayId, dayId)),
    ).toEqual([{ sold: 0 }, { sold: 0 }]);
  });

  it("preserves agreed prices, edits atomically and cancels portions once", async () => {
    const { dayId, first, second } = await fixture(4, 4);
    const order = await ordering.confirmOrder(customer, request(dayId, first, 3));
    const details = await ordering.getOrder(customer, order.id);
    const lineId = details.lines[0]?.id;
    await database.db.update(menuItems).set({ priceCents: 1500 }).where(eq(menuItems.id, second));
    const edit = {
      orderId: order.id,
      idempotencyKey: randomUUID(),
      expectedVersion: 1,
      additions: [{ menuItemId: second, quantity: 1, expectedPriceCents: 1500 }],
      removals: [{ orderLineId: lineId, quantity: 1 }],
    };
    const [left, right] = await Promise.all([
      ordering.editOrder(customer, edit),
      ordering.editOrder(customer, edit),
    ]);
    expect(left).toEqual(right);
    expect(left).toMatchObject({ version: 2, totalCents: 3500n });
    expect(await sold(dayId)).toBe(3);
    await expect(ordering.getOrder(otherCustomer, order.id)).rejects.toMatchObject({
      code: "not_found",
    });
    await expect(menu.changeDailyCapacity(admin, { id: dayId, capacity: 2 })).rejects.toThrow(
      "Daily capacity cannot be reduced below sold portions.",
    );
    await expect(menu.changeMealCapacity(admin, { id: first, capacity: 1 })).rejects.toThrow(
      "Meal capacity cannot be reduced below sold portions.",
    );
    const cancellation = { orderId: order.id, idempotencyKey: randomUUID(), expectedVersion: 2 };
    const [one, two] = await Promise.all([
      ordering.cancelOrder(customer, cancellation),
      ordering.cancelOrder(customer, cancellation),
    ]);
    expect(one).toEqual(two);
    expect(one).toMatchObject({ status: "cancelled", totalCents: 0n });
    expect(await sold(dayId)).toBe(0);
  });

  it("rolls back a failed edit and serializes conflicting edits against the order version", async () => {
    const { dayId, first, second } = await fixture(3, 3);
    const order = await ordering.confirmOrder(customer, request(dayId, first, 2));
    const details = await ordering.getOrder(customer, order.id);
    const lineId = details.lines[0]?.id;
    const edit = {
      orderId: order.id,
      idempotencyKey: randomUUID(),
      expectedVersion: 1,
      additions: [{ menuItemId: second, quantity: 3, expectedPriceCents: 1000 }],
      removals: [{ orderLineId: lineId, quantity: 1 }],
    };
    await expect(ordering.editOrder(customer, edit)).rejects.toThrow(
      "Daily capacity would be exceeded.",
    );
    expect(await ordering.getOrder(customer, order.id)).toEqual(details);
    expect(await sold(dayId)).toBe(2);
    const reduction = { ...edit, additions: [], removals: [{ orderLineId: lineId, quantity: 1 }] };
    const outcomes = await Promise.allSettled([
      ordering.editOrder(customer, { ...reduction, idempotencyKey: randomUUID() }),
      ordering.editOrder(customer, { ...reduction, idempotencyKey: randomUUID() }),
    ]);
    expectOneSuccessfulOperation(outcomes, { code: "version_conflict" });
    expect(await sold(dayId)).toBe(1);
  });

  it("requires telephone orders to target an active registered customer and originate from an administrator", async () => {
    const { dayId, first } = await fixture(4, 4);
    const telephone = {
      ...request(dayId, first),
      channel: "telephone",
      customerId: otherCustomer.id,
    };
    await expect(ordering.confirmOrder(customer, telephone)).rejects.toMatchObject({
      code: "forbidden",
    });
    await expect(
      ordering.confirmOrder(admin, { ...telephone, customerId: randomUUID() }),
    ).rejects.toMatchObject({ code: "not_found" });
    const order = await ordering.confirmOrder(admin, telephone);
    expect(await ordering.getOrder(otherCustomer, order.id)).toMatchObject({ id: order.id });
    await expect(ordering.getOrder(customer, order.id)).rejects.toMatchObject({
      code: "not_found",
    });
    expect(await sold(dayId)).toBe(1);
  });

  it("rejects stale prices, unpublished items and closed days", async () => {
    const { dayId, first, second } = await fixture(4, 4);
    await database.db.update(menuItems).set({ priceCents: 1100 }).where(eq(menuItems.id, first));
    await expect(ordering.confirmOrder(customer, request(dayId, first))).rejects.toMatchObject({
      code: "price_changed",
    });
    await database.db.update(menuItems).set({ published: false }).where(eq(menuItems.id, second));
    await expect(ordering.confirmOrder(customer, request(dayId, second))).rejects.toMatchObject({
      code: "invalid_selection",
    });
    const closed = await fixture(4, 4, "2000-01-01");
    await expect(
      ordering.confirmOrder(customer, request(closed.dayId, closed.first)),
    ).rejects.toMatchObject({ code: "closed" });
    expect(await sold(dayId)).toBe(0);
  });
});
