import "@tanstack/react-start/server-only";
import { randomUUID } from "node:crypto";
import { and, asc, eq, gte, isNotNull, isNull, lt, lte, or, sql } from "drizzle-orm";
import { db, withTransaction, type Transaction } from "../../server/db";
import { notificationOutbox } from "../../server/db/schema";
import type { DeliveryOutcome } from "./notifications.transport";

const maxAttempts = 5;
export type OutboxRecord = typeof notificationOutbox.$inferSelect;

export interface NewNotification {
  orderId: string;
  recipient: string;
  subject: string;
  body: string;
  replacesId?: string;
}

export async function enqueueNotification(tx: Transaction, message: NewNotification) {
  const [record] = await tx
    .insert(notificationOutbox)
    .values(message)
    .returning({ id: notificationOutbox.id });
  if (!record) {
    throw new Error("Notification could not be enqueued.");
  }
  return record.id;
}

export async function lockNotification(tx: Transaction, id: string) {
  const [record] = await tx
    .select()
    .from(notificationOutbox)
    .where(eq(notificationOutbox.id, id))
    .for("update");
  return record;
}

export async function findReplacement(tx: Transaction, id: string) {
  const [record] = await tx
    .select()
    .from(notificationOutbox)
    .where(eq(notificationOutbox.replacesId, id));
  return record;
}

export async function claimNotification() {
  return withTransaction(
    async (tx) => {
      // A worker might have submitted its final attempt before crashing. Preserve
      // that ambiguity for operator recovery instead of attempting another send.
      await tx
        .update(notificationOutbox)
        .set({
          status: "uncertain",
          terminalAt: sql`clock_timestamp()`,
          failureReason: "abandoned_final_attempt",
          claimToken: null,
          leaseUntil: null,
        })
        .where(
          and(
            eq(notificationOutbox.status, "pending"),
            gte(notificationOutbox.attempts, maxAttempts),
            lte(notificationOutbox.leaseUntil, sql`clock_timestamp()`),
          ),
        );
      const [record] = await tx
        .select()
        .from(notificationOutbox)
        .where(
          and(
            eq(notificationOutbox.status, "pending"),
            lt(notificationOutbox.attempts, maxAttempts),
            lte(notificationOutbox.availableAt, sql`clock_timestamp()`),
            or(
              isNull(notificationOutbox.leaseUntil),
              lte(notificationOutbox.leaseUntil, sql`clock_timestamp()`),
            ),
          ),
        )
        .orderBy(asc(notificationOutbox.availableAt), asc(notificationOutbox.id))
        .limit(1)
        .for("update", { skipLocked: true });
      if (!record) {
        return undefined;
      }
      const [claim] = await tx
        .update(notificationOutbox)
        .set({
          attempts: record.attempts + 1,
          claimToken: randomUUID(),
          leaseUntil: sql`clock_timestamp() + interval '60 seconds'`,
        })
        .where(eq(notificationOutbox.id, record.id))
        .returning();
      return claim;
    },
    { retry: true },
  );
}

type CompletionState = Pick<OutboxRecord, "status" | "failureReason"> & { delaySeconds: number };

function completionState(outcome: DeliveryOutcome, attempts: number): CompletionState {
  switch (outcome.status) {
    case "sent":
      return { status: "sent", failureReason: null, delaySeconds: 0 };
    case "failed":
      return { status: "failed", failureReason: "permanent_failure", delaySeconds: 0 };
    case "uncertain":
      return { status: "uncertain", failureReason: "submission_uncertain", delaySeconds: 0 };
    case "retry":
      return attempts < maxAttempts
        ? {
            status: "pending",
            failureReason: "transient_failure",
            delaySeconds: 5 * 2 ** (attempts - 1),
          }
        : { status: "failed", failureReason: "attempts_exhausted", delaySeconds: 0 };
  }
}

export async function completeNotification(claim: OutboxRecord, outcome: DeliveryOutcome) {
  const claimToken = claim.claimToken;
  if (!claimToken) {
    throw new Error("Notification has no active claim.");
  }
  const state = completionState(outcome, claim.attempts);
  const [updated] = await withTransaction((tx) =>
    tx
      .update(notificationOutbox)
      .set({
        status: state.status,
        failureReason: state.failureReason,
        claimToken: null,
        leaseUntil: null,
        terminalAt: state.status === "pending" ? null : sql`clock_timestamp()`,
        availableAt: sql`clock_timestamp() + (${state.delaySeconds} * interval '1 second')`,
      })
      .where(
        and(
          eq(notificationOutbox.id, claim.id),
          eq(notificationOutbox.status, "pending"),
          eq(notificationOutbox.claimToken, claimToken),
        ),
      )
      .returning({ status: notificationOutbox.status }),
  );
  return updated?.status;
}

export async function pruneNotificationContent() {
  await withTransaction((tx) =>
    tx
      .update(notificationOutbox)
      .set({ recipient: null, subject: null, body: null })
      .where(
        and(
          isNotNull(notificationOutbox.recipient),
          lt(notificationOutbox.terminalAt, sql`clock_timestamp() - interval '30 days'`),
        ),
      ),
  );
}

export function listOrderNotifications(orderId: string) {
  return db
    .select({
      id: notificationOutbox.id,
      status: notificationOutbox.status,
      attempts: notificationOutbox.attempts,
      failureReason: notificationOutbox.failureReason,
      availableAt: notificationOutbox.availableAt,
      createdAt: notificationOutbox.createdAt,
      terminalAt: notificationOutbox.terminalAt,
      replacesId: notificationOutbox.replacesId,
    })
    .from(notificationOutbox)
    .where(eq(notificationOutbox.orderId, orderId))
    .orderBy(asc(notificationOutbox.createdAt));
}
