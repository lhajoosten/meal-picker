import "@tanstack/react-start/server-only";
import { and, eq } from "drizzle-orm";
import type { Transaction } from "../../server/db";
import { accounts, menuDays, orderEdits, orderLines, orders } from "../../server/db/schema";
import type { MenuSelection } from "../menu";
import type { Addition } from "./orders.schema";
import { OrderError } from "./orders.errors";

export type Order = typeof orders.$inferSelect;
export type OrderLine = typeof orderLines.$inferSelect;
export type OrderResult = Pick<Order, "id" | "version" | "status" | "totalCents">;

export function resultOf(order: Order): OrderResult {
  return {
    id: order.id,
    version: order.version,
    status: order.status,
    totalCents: order.totalCents,
  };
}

export async function requireCustomer(tx: Transaction, customerId: string) {
  const [customer] = await tx
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.id, customerId), eq(accounts.role, "user"), eq(accounts.active, true)))
    .for("share");
  if (!customer) {
    throw new OrderError("not_found", "Customer account was not found.");
  }
}

export async function requireCollectionDay(tx: Transaction, dayId: string) {
  const [day] = await tx.select({ id: menuDays.id }).from(menuDays).where(eq(menuDays.id, dayId));
  if (!day) {
    throw new OrderError("not_found", "Collection day was not found.");
  }
}

export async function insertOrder(tx: Transaction, order: typeof orders.$inferInsert) {
  const [created] = await tx
    .insert(orders)
    .values(order)
    .onConflictDoNothing({ target: [orders.customerId, orders.idempotencyKey] })
    .returning();
  return created;
}

export async function findConfirmation(tx: Transaction, customerId: string, key: string) {
  const [order] = await tx
    .select()
    .from(orders)
    .where(and(eq(orders.customerId, customerId), eq(orders.idempotencyKey, key)));
  return order;
}

export async function lockOrder(tx: Transaction, orderId: string) {
  const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
  return order;
}

export async function readOrderLines(tx: Transaction, orderId: string) {
  return tx.select().from(orderLines).where(eq(orderLines.orderId, orderId));
}

export async function addLine(
  tx: Transaction,
  orderId: string,
  addition: Addition,
  selection: MenuSelection,
) {
  await tx.insert(orderLines).values({
    orderId,
    menuItemId: addition.menuItemId,
    quantity: addition.quantity,
    unitPriceCents: selection.item.priceCents,
    mealName: selection.meal.name,
    mealDescription: selection.meal.description,
    ingredients: selection.meal.ingredients,
    allergens: selection.meal.allergens,
  });
}

export async function cancelLinePortions(tx: Transaction, line: OrderLine, quantity: number) {
  await tx
    .update(orderLines)
    .set({ cancelledQuantity: line.cancelledQuantity + quantity })
    .where(eq(orderLines.id, line.id));
}

export async function updateOrder(
  tx: Transaction,
  orderId: string,
  changes: Pick<Order, "totalCents" | "status" | "version">,
) {
  const [order] = await tx.update(orders).set(changes).where(eq(orders.id, orderId)).returning();
  if (!order) {
    throw new OrderError("not_found", "Order was not found.");
  }
  return resultOf(order);
}

export async function findEdit(tx: Transaction, orderId: string, key: string) {
  const [edit] = await tx
    .select()
    .from(orderEdits)
    .where(and(eq(orderEdits.orderId, orderId), eq(orderEdits.idempotencyKey, key)));
  return edit;
}

export async function recordEdit(tx: Transaction, key: string, hash: string, result: OrderResult) {
  await tx.insert(orderEdits).values({
    orderId: result.id,
    idempotencyKey: key,
    requestHash: hash,
    resultVersion: result.version,
    resultStatus: result.status,
    resultTotalCents: result.totalCents,
  });
}
