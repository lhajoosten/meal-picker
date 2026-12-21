import "@tanstack/react-start/server-only";
import { and, eq, gt, lte } from "drizzle-orm";
import { db } from "../db";
import { ceremonies } from "../db/schema";
import { takeCeremonyCookie, writeCeremonyCookie } from "./cookies";
import { AuthenticationError } from "./errors";
import { ceremonyLifetime, digest, expiresIn, issueToken } from "./secrets";

type Ceremony = typeof ceremonies.$inferInsert;

export async function storeCeremony(
  ceremony: Pick<Ceremony, "kind" | "challenge" | "accountId" | "accountName">,
) {
  const secret = issueToken();
  await db.delete(ceremonies).where(lte(ceremonies.expiresAt, new Date()));
  await db
    .insert(ceremonies)
    .values({ ...ceremony, digest: secret.digest, expiresAt: expiresIn(ceremonyLifetime) });
  writeCeremonyCookie(secret.token);
}

export async function consumeCeremony(kind: Ceremony["kind"]) {
  const token = takeCeremonyCookie();
  if (!token) {
    throw new AuthenticationError();
  }
  // DELETE RETURNING consumes the challenge atomically, even when verification fails.
  const [ceremony] = await db
    .delete(ceremonies)
    .where(
      and(
        eq(ceremonies.digest, digest(token)),
        eq(ceremonies.kind, kind),
        gt(ceremonies.expiresAt, new Date()),
      ),
    )
    .returning();
  if (!ceremony) {
    throw new AuthenticationError();
  }
  return ceremony;
}
