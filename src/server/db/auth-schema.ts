import {
  bigint,
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const accountRole = pgEnum("account_role", ["admin", "user"]);
export const ceremonyKind = pgEnum("auth_ceremony_kind", ["setup", "sign_in"]);

export const accounts = pgTable("auth_accounts", {
  id: uuid().primaryKey(),
  name: text().notNull(),
  role: accountRole().notNull(),
  active: boolean().notNull().default(true),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const passkeys = pgTable(
  "auth_passkeys",
  {
    id: text().primaryKey(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: "cascade" }),
    publicKey: text().notNull(),
    counter: bigint({ mode: "number" }).notNull(),
    deviceType: text().notNull(),
    backedUp: boolean().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.accountId)],
);

export const sessions = pgTable(
  "auth_sessions",
  {
    digest: text().primaryKey(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: "cascade" }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
  },
  (table) => [index().on(table.accountId), index().on(table.expiresAt)],
);

export const ceremonies = pgTable(
  "auth_ceremonies",
  {
    digest: text().primaryKey(),
    kind: ceremonyKind().notNull(),
    challenge: text().notNull(),
    accountId: uuid(),
    accountName: text(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
  },
  (table) => [index().on(table.expiresAt)],
);

// The fixed installation record survives account removal and closes public setup permanently.
export const installations = pgTable("auth_installations", {
  id: text().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
