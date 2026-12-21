import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { orders } from "./ordering-schema";

export const notificationStatus = pgEnum("notification_status", [
  "pending",
  "sent",
  "failed",
  "uncertain",
]);

export const notificationOutbox = pgTable(
  "notification_outbox",
  {
    id: uuid().defaultRandom().primaryKey(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    replacesId: uuid().references((): AnyPgColumn => notificationOutbox.id),
    recipient: text(),
    subject: text(),
    body: text(),
    status: notificationStatus().notNull().default("pending"),
    attempts: integer().notNull().default(0),
    availableAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    leaseUntil: timestamp({ withTimezone: true }),
    claimToken: uuid(),
    failureReason: text(),
    terminalAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique().on(table.replacesId),
    index().on(table.status, table.availableAt),
    index().on(table.orderId),
    check("notification_attempts", sql`${table.attempts} >= 0`),
    check("notification_lease", sql`(${table.claimToken} is null) = (${table.leaseUntil} is null)`),
    check(
      "notification_content",
      sql`${table.status} <> 'pending' or (${table.recipient} is not null and ${table.subject} is not null and ${table.body} is not null)`,
    ),
    check(
      "notification_terminal",
      sql`(${table.status} = 'pending') = (${table.terminalAt} is null)`,
    ),
  ],
);
