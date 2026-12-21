import "@tanstack/react-start/server-only";
import {
  generateAuthenticationOptions,
  type AuthenticationResponseJSON,
} from "@simplewebauthn/server";
import { and, eq } from "drizzle-orm";
import { withTransaction } from "../db";
import { accounts, passkeys } from "../db/schema";
import { consumeCeremony, storeCeremony } from "./ceremonies";
import { getAuthConfig } from "./config";
import { readSessionCookie, writeSessionCookie } from "./cookies";
import { AuthenticationError } from "./errors";
import { ceremonyLifetime } from "./secrets";
import { createSession } from "./session";
import { verifyAuthentication } from "./webauthn";

export async function beginSignIn() {
  const options = await generateAuthenticationOptions({
    rpID: getAuthConfig().rpID,
    timeout: ceremonyLifetime * 1000,
    userVerification: "required",
  });
  await storeCeremony({ kind: "sign_in", challenge: options.challenge });
  return options;
}

export async function finishSignIn(response: AuthenticationResponseJSON) {
  const config = getAuthConfig();
  const ceremony = await consumeCeremony("sign_in");
  const priorToken = readSessionCookie();
  const token = await withTransaction(
    async (tx) => {
      // Serialize authentications against the same credential and account, including counter updates.
      const [passkey] = await tx
        .select({ credential: passkeys, account: accounts })
        .from(passkeys)
        .innerJoin(accounts, eq(accounts.id, passkeys.accountId))
        .where(and(eq(passkeys.id, response.id), eq(accounts.active, true)))
        .for("update");
      if (
        !passkey ||
        response.response.userHandle !== Buffer.from(passkey.account.id).toString("base64url")
      ) {
        throw new AuthenticationError();
      }
      const verified = await verifyAuthentication({
        response,
        expectedChallenge: ceremony.challenge,
        expectedOrigin: config.origin,
        expectedRPID: config.rpID,
        requireUserVerification: true,
        credential: {
          id: passkey.credential.id,
          publicKey: Buffer.from(passkey.credential.publicKey, "base64url"),
          counter: passkey.credential.counter,
        },
      });
      await tx
        .update(passkeys)
        .set({
          counter: verified.newCounter,
          deviceType: verified.credentialDeviceType,
          backedUp: verified.credentialBackedUp,
        })
        .where(eq(passkeys.id, passkey.credential.id));
      return createSession(tx, passkey.account.id, priorToken);
    },
    { retry: true },
  );
  writeSessionCookie(token);
}
