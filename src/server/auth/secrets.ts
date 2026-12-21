import "@tanstack/react-start/server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const sessionLifetime = 12 * 60 * 60;
export const ceremonyLifetime = 5 * 60;

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function issueToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, digest: digest(token) };
}

export function matchesSecret(candidate: string, expected: string) {
  return timingSafeEqual(
    Buffer.from(digest(candidate), "hex"),
    Buffer.from(digest(expected), "hex"),
  );
}

export function expiresIn(seconds: number) {
  return new Date(Date.now() + seconds * 1000);
}
