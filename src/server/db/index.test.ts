// @vitest-environment node
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { integer, pgTable } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type * as Database from "./index";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const entries = pgTable(`transaction_test_${randomUUID().replaceAll("-", "")}`, {
  id: integer().primaryKey(),
});

// Model a repository operation that must participate in its caller's transaction.
async function insertEntry(tx: Database.Transaction, id: number) {
  return tx.insert(entries).values({ id }).returning();
}

describe.skipIf(!testDatabaseUrl)("withTransaction (PostgreSQL)", () => {
  let database: typeof Database;

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", testDatabaseUrl);
    database = await import("./index");
    await database.db.execute(sql`create table ${entries} (id integer primary key)`);
  });

  afterAll(async () => {
    try {
      await database?.db.execute(sql`drop table if exists ${entries}`);
    } finally {
      await database?.db.$client.end();
      vi.unstubAllEnvs();
    }
  });

  it("commits repository writes and returns the callback result", async () => {
    const result = await database.withTransaction(async (tx) => {
      await insertEntry(tx, 1);
      return insertEntry(tx, 2);
    });

    expect(result).toEqual([{ id: 2 }]);
    expect(await database.db.select().from(entries).orderBy(entries.id)).toEqual([
      { id: 1 },
      { id: 2 },
    ]);
  });

  it("rolls back all writes and propagates the original failure", async () => {
    const failure = new Error("Operation failed");

    await expect(
      database.withTransaction(async (tx) => {
        await insertEntry(tx, 3);
        await insertEntry(tx, 4);
        throw failure;
      }),
    ).rejects.toBe(failure);

    expect(await database.db.select().from(entries).where(eq(entries.id, 3))).toEqual([]);
    expect(await database.db.select().from(entries).where(eq(entries.id, 4))).toEqual([]);
  });
});
