// @vitest-environment node
import { randomUUID } from "node:crypto";
import { EventEmitter, once } from "node:events";
import { eq, inArray, sql } from "drizzle-orm";
import { integer, pgTable } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type * as Database from "./index";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const entries = pgTable(`transaction_test_${randomUUID().replaceAll("-", "")}`, {
  id: integer().primaryKey(),
  value: integer().notNull().default(0),
});

// Model a repository operation that must participate in its caller's transaction.
async function insertEntry(tx: Database.Transaction, id: number) {
  return tx.insert(entries).values({ id }).returning({ id: entries.id });
}

describe.skipIf(!testDatabaseUrl)("withTransaction (PostgreSQL)", () => {
  let database: typeof Database;

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", testDatabaseUrl);
    database = await import("./index");
    await database.db.execute(
      sql`create table ${entries} (id integer primary key, value integer not null default 0)`,
    );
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
    expect(
      await database.db
        .select({ id: entries.id })
        .from(entries)
        .where(inArray(entries.id, [1, 2]))
        .orderBy(entries.id),
    ).toEqual([{ id: 1 }, { id: 2 }]);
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

  it.each(["read uncommitted", "read committed", "repeatable read", "serializable"] as const)(
    "applies %s isolation to the transaction",
    async (isolationLevel) => {
      const result = await database.withTransaction(
        (tx) =>
          tx.execute<{ transaction_isolation: string }>(sql`show transaction isolation level`),
        { isolationLevel },
      );

      expect(result[0]?.transaction_isolation).toBe(isolationLevel);
    },
  );

  it("can roll back a savepoint and commit the remaining outer work", async () => {
    const failure = new Error("Nested operation failed");
    await database.withTransaction(async (tx) => {
      await insertEntry(tx, 5);
      await expect(
        tx.transaction(async (nested) => {
          await insertEntry(nested, 6);
          throw failure;
        }),
      ).rejects.toBe(failure);
      await tx.transaction((nested) => insertEntry(nested, 7));
    });

    expect(
      await database.db
        .select({ id: entries.id })
        .from(entries)
        .where(inArray(entries.id, [5, 6, 7]))
        .orderBy(entries.id),
    ).toEqual([{ id: 5 }, { id: 7 }]);
  });

  it("rolls back successful savepoint work when the outer transaction fails", async () => {
    const failure = new Error("Outer operation failed");
    await expect(
      database.withTransaction(async (tx) => {
        await tx.transaction((nested) => insertEntry(nested, 8));
        throw failure;
      }),
    ).rejects.toBe(failure);

    expect(await database.db.select().from(entries).where(eq(entries.id, 8))).toEqual([]);
  });

  it("retries a serializable conflict from a fresh snapshot and rolls back the failed attempt", async () => {
    await database.db.insert(entries).values({ id: 20 });
    let attempts = 0;

    const result = await database.withTransaction(
      async (tx) => {
        attempts++;
        const [entry] = await tx.select().from(entries).where(eq(entries.id, 20));
        if (!entry) {
          throw new Error("Expected counter row");
        }
        await insertEntry(tx, 20 + attempts);

        if (attempts === 1) {
          // A separate pooled connection commits after the transaction takes its snapshot.
          await database.db.update(entries).set({ value: 1 }).where(eq(entries.id, 20));
        }

        await tx
          .update(entries)
          .set({ value: entry.value + 1 })
          .where(eq(entries.id, 20));
        return entry.value + 1;
      },
      { isolationLevel: "serializable", retry: true },
    );

    expect(attempts).toBe(2);
    expect(result).toBe(2);
    expect(
      await database.db
        .select()
        .from(entries)
        .where(inArray(entries.id, [20, 21, 22]))
        .orderBy(entries.id),
    ).toEqual([
      { id: 20, value: 2 },
      { id: 22, value: 0 },
    ]);
  });

  it("retries a real deadlock between transactions locking rows in opposite order", async () => {
    await database.db.insert(entries).values([{ id: 40 }, { id: 41 }]);
    const firstLocks = new EventEmitter();
    let attempts = 0;

    const updateBoth = (firstId: number, secondId: number) =>
      database.withTransaction(
        async (tx) => {
          await tx
            .update(entries)
            .set({ value: sql`${entries.value} + 1` })
            .where(eq(entries.id, firstId));
          attempts++;

          // Both initial attempts must hold their first row lock before either requests the other.
          if (attempts === 1) {
            await once(firstLocks, "ready", { signal: AbortSignal.timeout(5000) });
          } else if (attempts === 2) {
            firstLocks.emit("ready");
          }

          await tx
            .update(entries)
            .set({ value: sql`${entries.value} + 1` })
            .where(eq(entries.id, secondId));
        },
        { retry: true },
      );

    await Promise.all([updateBoth(40, 41), updateBoth(41, 40)]);

    expect(attempts).toBe(3);
    expect(
      await database.db
        .select()
        .from(entries)
        .where(inArray(entries.id, [40, 41]))
        .orderBy(entries.id),
    ).toEqual([
      { id: 40, value: 2 },
      { id: 41, value: 2 },
    ]);
  }, 10000);

  it.each([
    { code: "40001", statement: sql`do $$ begin raise sqlstate '40001'; end $$` },
    { code: "40P01", statement: sql`do $$ begin raise sqlstate '40P01'; end $$` },
  ])("limits retryable PostgreSQL error $code to three attempts", async ({ code, statement }) => {
    let attempts = 0;
    await expect(
      database.withTransaction(
        async (tx) => {
          attempts++;
          await tx.execute(statement);
        },
        { retry: true },
      ),
    ).rejects.toMatchObject({ cause: { code } });

    expect(attempts).toBe(3);
  });

  it("does not retry a serialization failure unless requested", async () => {
    let attempts = 0;
    await expect(
      database.withTransaction(async (tx) => {
        attempts++;
        await tx.execute(sql`do $$ begin raise sqlstate '40001'; end $$`);
      }),
    ).rejects.toMatchObject({ cause: { code: "40001" } });

    expect(attempts).toBe(1);
  });

  it("does not retry constraint violations or application failures", async () => {
    await database.db.insert(entries).values({ id: 30 });
    let attempts = 0;
    await expect(
      database.withTransaction(
        async (tx) => {
          attempts++;
          await insertEntry(tx, 30);
        },
        { retry: true },
      ),
    ).rejects.toMatchObject({ cause: { code: "23505" } });
    expect(attempts).toBe(1);

    const failure = new Error("Application failure");
    await expect(
      database.withTransaction(
        async () => {
          attempts++;
          throw failure;
        },
        { retry: true },
      ),
    ).rejects.toBe(failure);
    expect(attempts).toBe(2);
  });
});
