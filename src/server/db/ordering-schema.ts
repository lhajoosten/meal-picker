import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { accounts } from "./auth-schema";

export const kitchens = pgTable("kitchens", {
  id: uuid().defaultRandom().primaryKey(),
  name: text().notNull(),
});

export const meals = pgTable("meals", {
  id: uuid().defaultRandom().primaryKey(),
  kitchenId: uuid()
    .notNull()
    .references(() => kitchens.id),
  name: text().notNull(),
  description: text().notNull(),
  ingredients: text().notNull(),
  allergens: text().array().notNull(),
  archived: boolean().notNull().default(false),
});

export const menuDays = pgTable(
  "menu_days",
  {
    id: uuid().defaultRandom().primaryKey(),
    kitchenId: uuid()
      .notNull()
      .references(() => kitchens.id),
    collectionDate: date().notNull(),
    capacity: integer().notNull(),
    sold: integer().notNull().default(0),
  },
  (table) => [
    unique().on(table.kitchenId, table.collectionDate),
    check(
      "menu_day_capacity",
      sql`${table.capacity} > 0 and ${table.sold} between 0 and ${table.capacity}`,
    ),
  ],
);

export const menuItems = pgTable(
  "menu_items",
  {
    id: uuid().defaultRandom().primaryKey(),
    dayId: uuid()
      .notNull()
      .references(() => menuDays.id),
    mealId: uuid()
      .notNull()
      .references(() => meals.id),
    priceCents: integer().notNull(),
    capacity: integer().notNull(),
    sold: integer().notNull().default(0),
    published: boolean().notNull().default(false),
    salesOpen: boolean().notNull().default(true),
  },
  (table) => [
    unique().on(table.dayId, table.mealId),
    check(
      "menu_item_capacity",
      sql`${table.capacity} > 0 and ${table.sold} between 0 and ${table.capacity}`,
    ),
    check("menu_item_price", sql`${table.priceCents} > 0`),
  ],
);

export const orderStatus = pgEnum("order_status", ["confirmed", "cancelled"]);
export const orderChannel = pgEnum("order_channel", ["online", "telephone"]);

export const orders = pgTable(
  "orders",
  {
    id: uuid().defaultRandom().primaryKey(),
    customerId: uuid()
      .notNull()
      .references(() => accounts.id),
    createdBy: uuid()
      .notNull()
      .references(() => accounts.id),
    dayId: uuid()
      .notNull()
      .references(() => menuDays.id),
    channel: orderChannel().notNull(),
    idempotencyKey: uuid().notNull(),
    requestHash: text().notNull(),
    contactEmail: text().notNull(),
    status: orderStatus().notNull().default("confirmed"),
    version: integer().notNull().default(1),
    totalCents: bigint({ mode: "bigint" })
      .notNull()
      .default(sql`0`),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique().on(table.customerId, table.idempotencyKey),
    index().on(table.dayId),
    check("order_total", sql`${table.totalCents} >= 0`),
    check("order_version", sql`${table.version} > 0`),
  ],
);

export const orderLines = pgTable(
  "order_lines",
  {
    id: uuid().defaultRandom().primaryKey(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    menuItemId: uuid()
      .notNull()
      .references(() => menuItems.id),
    quantity: integer().notNull(),
    cancelledQuantity: integer().notNull().default(0),
    unitPriceCents: integer().notNull(),
    mealName: text().notNull(),
    mealDescription: text().notNull(),
    ingredients: text().notNull(),
    allergens: text().array().notNull(),
  },
  (table) => [
    index().on(table.orderId),
    index().on(table.menuItemId),
    check(
      "order_line_quantity",
      sql`${table.quantity} > 0 and ${table.cancelledQuantity} between 0 and ${table.quantity}`,
    ),
    check("order_line_price", sql`${table.unitPriceCents} > 0`),
  ],
);

export const orderEdits = pgTable(
  "order_edits",
  {
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    idempotencyKey: uuid().notNull(),
    requestHash: text().notNull(),
    resultVersion: integer().notNull(),
    resultStatus: orderStatus().notNull(),
    resultTotalCents: bigint({ mode: "bigint" }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.orderId, table.idempotencyKey)],
);
