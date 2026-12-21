import "@tanstack/react-start/server-only";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { withTransaction, type Transaction } from "../../server/db";
import { menuDays, orders } from "../../server/db/schema";
import {
  enqueueNotification,
  findReplacement,
  listOrderNotifications,
  lockNotification,
} from "../notifications";
import { OrderError } from "./orders.errors";
import { lockOrder, readOrderLines } from "./orders.repository";
import type { OrderPrincipal } from "./orders.schema";

function formatCents(amount: bigint) {
  return `€ ${amount / 100n},${String(amount % 100n).padStart(2, "0")}`;
}

export async function queueOrderConfirmation(
  tx: Transaction,
  orderId: string,
  recipient: string,
  replacesId?: string,
) {
  const [order] = await tx
    .select({ order: orders, collectionDate: menuDays.collectionDate })
    .from(orders)
    .innerJoin(menuDays, eq(orders.dayId, menuDays.id))
    .where(eq(orders.id, orderId));
  if (!order) {
    throw new OrderError("not_found", "Order was not found.");
  }
  const lines = await readOrderLines(tx, orderId);
  const active = lines
    .filter((line) => line.quantity > line.cancelledQuantity)
    .map(
      (line) =>
        `${line.quantity - line.cancelledQuantity} × ${line.mealName} (${formatCents(BigInt(line.unitPriceCents))} per portie)`,
    );
  const subject = `Meal Picker - bestelling ${order.order.status === "cancelled" ? "geannuleerd" : "bevestigd"}`;
  const body = [
    subject,
    `Bestelling: ${orderId}`,
    `Afhaaldatum: ${order.collectionDate}`,
    ...active,
    `Totaal: ${formatCents(order.order.totalCents)}`,
    "Betaling bij het ophalen.",
  ].join("\n");
  return enqueueNotification(tx, { orderId, recipient, subject, body, replacesId });
}

export const resendConfirmationSchema = z.object({
  notificationId: z.uuid(),
  recipient: z.email().max(320),
  confirmUncertain: z.boolean().default(false),
});

export async function resendOrderConfirmation(actor: OrderPrincipal, input: unknown) {
  if (actor.role !== "admin") {
    throw new OrderError("forbidden", "Administrator access is required.");
  }
  const request = resendConfirmationSchema.parse(input);
  return withTransaction(
    async (tx) => {
      const failed = await lockNotification(tx, request.notificationId);
      if (!failed) {
        throw new OrderError("not_found", "Notification was not found.");
      }
      const replacement = await findReplacement(tx, failed.id);
      if (replacement) {
        if (replacement.recipient !== request.recipient) {
          throw new OrderError(
            "idempotency_conflict",
            "A replacement notification already exists.",
          );
        }
        return replacement.id;
      }
      if (
        failed.status !== "failed" &&
        !(failed.status === "uncertain" && request.confirmUncertain)
      ) {
        throw new OrderError("invalid_selection", "The notification is not eligible for resend.");
      }
      const order = await lockOrder(tx, failed.orderId);
      if (!order) {
        throw new OrderError("not_found", "Order was not found.");
      }
      await tx
        .update(orders)
        .set({ contactEmail: request.recipient })
        .where(eq(orders.id, order.id));
      return queueOrderConfirmation(tx, order.id, request.recipient, failed.id);
    },
    { retry: true },
  );
}

export function getOrderNotificationStatuses(actor: OrderPrincipal, orderId: string) {
  if (actor.role !== "admin") {
    throw new OrderError("forbidden", "Administrator access is required.");
  }
  return listOrderNotifications(z.uuid().parse(orderId));
}
