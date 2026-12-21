import "@tanstack/react-start/server-only";
import { randomUUID } from "node:crypto";
import { generateRegistrationOptions, type RegistrationResponseJSON } from "@simplewebauthn/server";
import { eq } from "drizzle-orm";
import { db, withTransaction } from "../db";
import { accounts, installations, passkeys } from "../db/schema";
import { consumeCeremony, storeCeremony } from "./ceremonies";
import { getAuthConfig } from "./config";
import { readSessionCookie, writeSessionCookie } from "./cookies";
import { AuthenticationError } from "./errors";
import { ceremonyLifetime, matchesSecret } from "./secrets";
import { createSession } from "./session";
import { verifyRegistration } from "./webauthn";

const installationId = "owner";

export async function setupStatus() {
  const [installation] = await db
    .select({ id: installations.id })
    .from(installations)
    .where(eq(installations.id, installationId));
  if (installation) {
    return "initialized" as const;
  }
  return getAuthConfig().setupSecret ? ("available" as const) : ("locked" as const);
}

export async function beginSetup(input: { name: string; secret: string }) {
  const config = getAuthConfig();
  if (
    !config.setupSecret ||
    !matchesSecret(input.secret, config.setupSecret) ||
    (await setupStatus()) !== "available"
  ) {
    throw new AuthenticationError("Setup is unavailable or the setup secret is incorrect.");
  }
  const accountId = randomUUID();
  const options = await generateRegistrationOptions({
    rpName: "Meal Picker",
    rpID: config.rpID,
    userID: Buffer.from(accountId),
    userName: input.name,
    userDisplayName: input.name,
    timeout: ceremonyLifetime * 1000,
    attestationType: "none",
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await storeCeremony({
    kind: "setup",
    challenge: options.challenge,
    accountId,
    accountName: input.name,
  });
  return options;
}

export async function finishSetup(response: RegistrationResponseJSON) {
  const config = getAuthConfig();
  const ceremony = await consumeCeremony("setup");
  if (!config.setupSecret || !ceremony.accountId || !ceremony.accountName) {
    throw new AuthenticationError();
  }
  const verified = await verifyRegistration({
    response,
    expectedChallenge: ceremony.challenge,
    expectedOrigin: config.origin,
    expectedRPID: config.rpID,
    requireUserVerification: true,
  });
  const { accountId, accountName } = ceremony;
  const priorToken = readSessionCookie();
  const token = await withTransaction(
    async (tx) => {
      // Only the transaction that claims the permanent installation record can create an owner.
      const [claimed] = await tx
        .insert(installations)
        .values({ id: installationId })
        .onConflictDoNothing()
        .returning();
      if (!claimed) {
        throw new AuthenticationError("Owner setup has already been completed.");
      }
      await tx.insert(accounts).values({ id: accountId, name: accountName, role: "admin" });
      await tx.insert(passkeys).values({
        id: verified.credential.id,
        accountId,
        publicKey: Buffer.from(verified.credential.publicKey).toString("base64url"),
        counter: verified.credential.counter,
        deviceType: verified.credentialDeviceType,
        backedUp: verified.credentialBackedUp,
      });
      return createSession(tx, accountId, priorToken);
    },
    { retry: true },
  );
  writeSessionCookie(token);
}
