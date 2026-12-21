import "@tanstack/react-start/server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import { getServerEnv } from "../env";
import * as schema from "./schema";

export const db = drizzle(getServerEnv().DATABASE_URL, { schema });

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Owns the transaction for a slice operation. Await all database work using
 * the supplied handle and let failures escape so Drizzle can roll back.
 * Perform external I/O outside the callback.
 */
export function withTransaction<T>(fn: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(fn);
}
