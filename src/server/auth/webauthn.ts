import "@tanstack/react-start/server-only";
import {
  verifyRegistrationResponse,
  verifyAuthenticationResponse,
  type VerifyRegistrationResponseOpts,
  type VerifyAuthenticationResponseOpts,
} from "@simplewebauthn/server";
import { z } from "zod";
import { AuthenticationError } from "./errors";

const clientDataSchema = z.object({ crossOrigin: z.literal(false).optional() });

function checkTopLevel(encoded: string) {
  clientDataSchema.parse(JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")));
}

export async function verifyRegistration(options: VerifyRegistrationResponseOpts) {
  try {
    checkTopLevel(options.response.response.clientDataJSON);
    const result = await verifyRegistrationResponse(options);
    if (result.verified) {
      return result.registrationInfo;
    }
  } catch (cause) {
    // The verifier processes untrusted authenticator data and reports failures as errors.
    throw new AuthenticationError(undefined, { cause });
  }
  throw new AuthenticationError();
}

export async function verifyAuthentication(options: VerifyAuthenticationResponseOpts) {
  try {
    checkTopLevel(options.response.response.clientDataJSON);
    const result = await verifyAuthenticationResponse(options);
    if (result.verified) {
      return result.authenticationInfo;
    }
  } catch (cause) {
    throw new AuthenticationError(undefined, { cause });
  }
  throw new AuthenticationError();
}
