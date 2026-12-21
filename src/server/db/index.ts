import "@tanstack/react-start/server-only";
import { setTimeout as delay } from "node:timers/promises";
import { DrizzleQueryError } from "drizzle-orm";
import type { PgTransactionConfig } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import { PostgresError } from "postgres";
import { getServerEnv } from "../env";
import * as schema from "./schema";

export const db = drizzle(getServerEnv().DATABASE_URL, { schema });

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface TransactionOptions {
  isolationLevel?: PgTransactionConfig["isolationLevel"];
  /** Opt in only when the entire callback can safely run again. */
  retry?: boolean;
}

function isRetryableTransactionError(error: unknown): boolean {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  return cause instanceof PostgresError && (cause.code === "40001" || cause.code === "40P01");
}

/**
 * Owns the transaction for a slice operation. Await all database work using
 * the supplied handle and let failures escape so Drizzle can roll back.
 * Perform external I/O outside the callback. With retries enabled, each
 * attempt starts a new transaction and executes the whole callback again.
 */
export async function withTransaction<T>(
  fn: (tx: Transaction) => Promise<T>,
  options: TransactionOptions = {},
): Promise<T> {
  const config = options.isolationLevel ? { isolationLevel: options.isolationLevel } : undefined;
  const maxAttempts = options.retry ? 3 : 1;

  for (let attempt = 1; ; attempt++) {
    try {
      // oxlint-disable-next-line eslint/no-await-in-loop -- A previous attempt must finish before starting another.
      return await db.transaction(fn, config);
    } catch (error) {
      if (attempt >= maxAttempts || !isRetryableTransactionError(error)) {
        throw error;
      }

      // oxlint-disable-next-line eslint/no-await-in-loop -- Back off outside the transaction before retrying.
      await delay(25 * 2 ** (attempt - 1) + Math.random() * 25);
    }
  }
}
