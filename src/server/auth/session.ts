import "@tanstack/react-start/server-only";
import { and, eq, gt, lte } from "drizzle-orm";
import { db, type Transaction } from "../db";
import { accounts, sessions } from "../db/schema";
import { digest, expiresIn, issueToken, sessionLifetime } from "./secrets";

export async function createSession(tx: Transaction, accountId: string, priorToken?: string) {
  const secret = issueToken();
  await tx.delete(sessions).where(lte(sessions.expiresAt, new Date()));
  if (priorToken) {
    await tx.delete(sessions).where(eq(sessions.digest, digest(priorToken)));
  }
  await tx
    .insert(sessions)
    .values({ digest: secret.digest, accountId, expiresAt: expiresIn(sessionLifetime) });
  return secret.token;
}

export async function findPrincipal(token: string | undefined) {
  if (!token) {
    return null;
  }
  const [principal] = await db
    .select({ id: accounts.id, name: accounts.name, role: accounts.role })
    .from(sessions)
    .innerJoin(accounts, eq(accounts.id, sessions.accountId))
    .where(
      and(
        eq(sessions.digest, digest(token)),
        gt(sessions.expiresAt, new Date()),
        eq(accounts.active, true),
      ),
    );
  return principal ?? null;
}

export async function revokeSession(token: string | undefined) {
  if (token) {
    await db.delete(sessions).where(eq(sessions.digest, digest(token)));
  }
}
