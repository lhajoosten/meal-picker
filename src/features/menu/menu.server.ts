import "@tanstack/react-start/server-only";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { AuthorizationError } from "../../server/auth/errors";
import { withTransaction, type Transaction } from "../../server/db";
import { meals, menuDays, menuItems } from "../../server/db/schema";

export class MenuCapacityError extends Error {
  constructor(message = "The available capacity would be exceeded.") {
    super(message);
    this.name = "MenuCapacityError";
  }
}

export class MenuNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MenuNotFoundError";
  }
}

export async function lockMenuDay(tx: Transaction, dayId: string) {
  const [day] = await tx.select().from(menuDays).where(eq(menuDays.id, dayId)).for("no key update");
  return day;
}

export type LockedMenuDay = NonNullable<Awaited<ReturnType<typeof lockMenuDay>>>;

export async function isOrderingOpen(tx: Transaction, dayId: string) {
  const [result] = await tx
    .select({
      open: sql<boolean>`clock_timestamp() < ((${menuDays.collectionDate} - 1 + time '20:00') at time zone 'Europe/Amsterdam')`,
    })
    .from(menuDays)
    .where(eq(menuDays.id, dayId));
  return result?.open ?? false;
}

export async function readMenuSelections(tx: Transaction, dayId: string) {
  return tx
    .select({ item: menuItems, meal: meals })
    .from(menuItems)
    .innerJoin(meals, eq(menuItems.mealId, meals.id))
    .where(eq(menuItems.dayId, dayId));
}

export type MenuSelection = Awaited<ReturnType<typeof readMenuSelections>>[number];

// All capacity writers acquire the same day lock before changing item or daily counters.
export async function applyCapacityChanges(
  tx: Transaction,
  day: LockedMenuDay,
  changes: ReadonlyMap<string, number>,
) {
  const totalDelta = [...changes.values()].reduce((sum, delta) => sum + delta, 0);
  const dailySold = day.sold + totalDelta;
  if (!Number.isSafeInteger(dailySold) || dailySold < 0 || dailySold > day.capacity) {
    throw new MenuCapacityError("Daily capacity would be exceeded.");
  }

  for (const [itemId, delta] of changes) {
    if (delta === 0) {
      continue;
    }
    // oxlint-disable-next-line eslint/no-await-in-loop -- Check each locked offering before its change.
    const [item] = await tx
      .select()
      .from(menuItems)
      .where(and(eq(menuItems.id, itemId), eq(menuItems.dayId, day.id)));
    if (
      !item ||
      !Number.isSafeInteger(item.sold + delta) ||
      item.sold + delta < 0 ||
      item.sold + delta > item.capacity
    ) {
      throw new MenuCapacityError("Meal capacity would be exceeded.");
    }
    // oxlint-disable-next-line eslint/no-await-in-loop -- Stop capacity changes on the first failing update.
    await tx
      .update(menuItems)
      .set({ sold: item.sold + delta })
      .where(eq(menuItems.id, itemId));
  }
  await tx.update(menuDays).set({ sold: dailySold }).where(eq(menuDays.id, day.id));
}

const capacitySchema = z.object({ id: z.uuid(), capacity: z.int().positive().max(2147483647) });

export async function changeDailyCapacity(actor: { role: "admin" | "user" }, input: unknown) {
  if (actor.role !== "admin") {
    throw new AuthorizationError();
  }
  const { id, capacity } = capacitySchema.parse(input);
  return withTransaction(
    async (tx) => {
      const day = await lockMenuDay(tx, id);
      if (!day) {
        throw new MenuNotFoundError("Collection day was not found.");
      }
      if (day.sold > capacity) {
        throw new MenuCapacityError("Daily capacity cannot be reduced below sold portions.");
      }
      await tx.update(menuDays).set({ capacity }).where(eq(menuDays.id, id));
    },
    { retry: true },
  );
}

export async function changeMealCapacity(actor: { role: "admin" | "user" }, input: unknown) {
  if (actor.role !== "admin") {
    throw new AuthorizationError();
  }
  const { id, capacity } = capacitySchema.parse(input);
  return withTransaction(
    async (tx) => {
      const [item] = await tx
        .select({ dayId: menuItems.dayId })
        .from(menuItems)
        .where(eq(menuItems.id, id));
      if (!item || !(await lockMenuDay(tx, item.dayId))) {
        throw new MenuNotFoundError("Menu offering was not found.");
      }
      const [current] = await tx.select().from(menuItems).where(eq(menuItems.id, id));
      if (!current) {
        throw new MenuNotFoundError("Menu offering was not found.");
      }
      if (current.sold > capacity) {
        throw new MenuCapacityError("Meal capacity cannot be reduced below sold portions.");
      }
      await tx.update(menuItems).set({ capacity }).where(eq(menuItems.id, id));
    },
    { retry: true },
  );
}
