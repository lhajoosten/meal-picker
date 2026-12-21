import "@tanstack/react-start/server-only";
import { createHash } from "node:crypto";
import { withTransaction, type Transaction } from "../../server/db";
import {
  applyCapacityChanges,
  isOrderingOpen,
  lockMenuDay,
  readMenuSelections,
  type LockedMenuDay,
  type MenuSelection,
} from "../menu";
import { queueOrderConfirmation } from "./order-notifications.server";
import { OrderError } from "./orders.errors";
import {
  addLine,
  cancelLinePortions,
  findConfirmation,
  findEdit,
  insertOrder,
  lockOrder,
  readOrderLines,
  recordEdit,
  requireCollectionDay,
  requireCustomer,
  resultOf,
  updateOrder,
  type Order,
  type OrderLine,
} from "./orders.repository";
import {
  cancelOrderSchema,
  confirmOrderSchema,
  editOrderSchema,
  type Addition,
  type EditOrder,
  type OrderPrincipal,
} from "./orders.schema";

function hashRequest(value: object) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function sortAdditions(additions: Addition[]) {
  return additions.toSorted((a, b) => a.menuItemId.localeCompare(b.menuItemId));
}

function requireOwnership(actor: OrderPrincipal, order: Order | undefined): asserts order is Order {
  if (!order || (actor.role !== "admin" && actor.id !== order.customerId)) {
    throw new OrderError("not_found", "Order was not found.");
  }
}

async function requireOpenDay(tx: Transaction, dayId: string) {
  const day = await lockMenuDay(tx, dayId);
  if (!day) {
    throw new OrderError("not_found", "Collection day was not found.");
  }
  if (!(await isOrderingOpen(tx, dayId))) {
    throw new OrderError("closed", "The ordering deadline has passed.");
  }
  return day;
}

function validateAddition(
  day: LockedMenuDay,
  selections: ReadonlyMap<string, MenuSelection>,
  addition: Addition,
) {
  const selection = selections.get(addition.menuItemId);
  if (
    !selection ||
    selection.meal.kitchenId !== day.kitchenId ||
    selection.meal.archived ||
    !selection.item.published ||
    !selection.item.salesOpen
  ) {
    throw new OrderError("invalid_selection", "The selected meal is unavailable.");
  }
  if (selection.item.priceCents !== addition.expectedPriceCents) {
    throw new OrderError(
      "price_changed",
      `The price of ${selection.meal.name} changed to ${selection.item.priceCents} cents.`,
    );
  }
  return selection;
}

async function addSelections(
  tx: Transaction,
  scope: { orderId: string; day: LockedMenuDay },
  additions: Addition[],
  changes: Map<string, number>,
) {
  const available = await readMenuSelections(tx, scope.day.id);
  const selections = new Map(available.map((selection) => [selection.item.id, selection]));
  let total = 0n;
  for (const addition of additions) {
    const selection = validateAddition(scope.day, selections, addition);
    changes.set(addition.menuItemId, (changes.get(addition.menuItemId) ?? 0) + addition.quantity);
    total += BigInt(addition.quantity) * BigInt(selection.item.priceCents);
    // oxlint-disable-next-line eslint/no-await-in-loop -- Keep transactional writes ordered and stop on the first failure.
    await addLine(tx, scope.orderId, addition, selection);
  }
  return total;
}

export async function confirmOrder(actor: OrderPrincipal, input: unknown) {
  const request = confirmOrderSchema.parse(input);
  if (request.channel === "telephone" && actor.role !== "admin") {
    throw new OrderError("forbidden", "Administrator access is required for telephone orders.");
  }
  const customerId = request.channel === "telephone" ? request.customerId : actor.id;
  const lines = sortAdditions(request.lines);
  const requestHash = hashRequest({ ...request, lines });

  return withTransaction(
    async (tx) => {
      await requireCustomer(tx, customerId);
      await requireCollectionDay(tx, request.dayId);
      const order = await insertOrder(tx, {
        customerId,
        createdBy: actor.id,
        dayId: request.dayId,
        channel: request.channel,
        idempotencyKey: request.idempotencyKey,
        requestHash,
        contactEmail: request.contactEmail,
      });
      if (!order) {
        const existing = await findConfirmation(tx, customerId, request.idempotencyKey);
        if (!existing || existing.requestHash !== requestHash) {
          throw new OrderError(
            "idempotency_conflict",
            "The confirmation key was already used for a different request.",
          );
        }
        return resultOf(existing);
      }
      const day = await requireOpenDay(tx, request.dayId);
      const changes = new Map<string, number>();
      const totalCents = await addSelections(tx, { orderId: order.id, day }, lines, changes);
      await applyCapacityChanges(tx, day, changes);
      const result = await updateOrder(tx, order.id, {
        totalCents,
        status: "confirmed",
        version: 1,
      });
      await queueOrderConfirmation(tx, order.id, request.contactEmail);
      return result;
    },
    { retry: true },
  );
}

async function removeSelections(
  tx: Transaction,
  lines: OrderLine[],
  removals: EditOrder["removals"],
  changes: Map<string, number>,
) {
  const byId = new Map(lines.map((line) => [line.id, line]));
  let total = 0n;
  for (const removal of removals) {
    const line = byId.get(removal.orderLineId);
    if (!line || removal.quantity > line.quantity - line.cancelledQuantity) {
      throw new OrderError(
        "invalid_selection",
        "The requested portions are unavailable to cancel.",
      );
    }
    changes.set(line.menuItemId, (changes.get(line.menuItemId) ?? 0) - removal.quantity);
    total += BigInt(removal.quantity) * BigInt(line.unitPriceCents);
    // oxlint-disable-next-line eslint/no-await-in-loop -- Keep transactional writes ordered and stop on the first failure.
    await cancelLinePortions(tx, line, removal.quantity);
  }
  return total;
}

async function replayEdit(tx: Transaction, orderId: string, key: string, hash: string) {
  const previous = await findEdit(tx, orderId, key);
  if (!previous) {
    return undefined;
  }
  if (previous.requestHash !== hash) {
    throw new OrderError(
      "idempotency_conflict",
      "The edit key was already used for a different request.",
    );
  }
  return {
    id: orderId,
    version: previous.resultVersion,
    status: previous.resultStatus,
    totalCents: previous.resultTotalCents,
  };
}

async function changeOrder(actor: OrderPrincipal, request: EditOrder, cancel: boolean) {
  const additions = sortAdditions(request.additions);
  const removals = request.removals.toSorted((a, b) => a.orderLineId.localeCompare(b.orderLineId));
  const hash = hashRequest({ ...request, additions, removals, cancel });
  return withTransaction(
    async (tx) => {
      const order = await lockOrder(tx, request.orderId);
      requireOwnership(actor, order);
      const previous = await replayEdit(tx, order.id, request.idempotencyKey, hash);
      if (previous) {
        return previous;
      }
      if (cancel && order.status === "cancelled") {
        return resultOf(order);
      }
      if (order.status !== "confirmed" || order.version !== request.expectedVersion) {
        throw new OrderError(
          "version_conflict",
          "The order has changed. Reload it before editing.",
        );
      }
      const day = await requireOpenDay(tx, order.dayId);
      const lines = await readOrderLines(tx, order.id);
      const actualRemovals = cancel
        ? lines
            .filter((line) => line.quantity > line.cancelledQuantity)
            .map((line) => ({
              orderLineId: line.id,
              quantity: line.quantity - line.cancelledQuantity,
            }))
        : removals;
      const changes = new Map<string, number>();
      const removed = await removeSelections(tx, lines, actualRemovals, changes);
      const added = await addSelections(tx, { orderId: order.id, day }, additions, changes);
      await applyCapacityChanges(tx, day, changes);
      const totalCents = order.totalCents - removed + added;
      const result = await updateOrder(tx, order.id, {
        totalCents,
        status: totalCents === 0n ? "cancelled" : "confirmed",
        version: order.version + 1,
      });
      await recordEdit(tx, request.idempotencyKey, hash, result);
      return result;
    },
    { retry: true },
  );
}

export function editOrder(actor: OrderPrincipal, input: unknown) {
  return changeOrder(actor, editOrderSchema.parse(input), false);
}

export function cancelOrder(actor: OrderPrincipal, input: unknown) {
  return changeOrder(
    actor,
    { ...cancelOrderSchema.parse(input), additions: [], removals: [] },
    true,
  );
}

export function getOrder(actor: OrderPrincipal, orderId: string) {
  return withTransaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    requireOwnership(actor, order);
    return {
      ...resultOf(order),
      dayId: order.dayId,
      contactEmail: order.contactEmail,
      lines: await readOrderLines(tx, order.id),
    };
  });
}
