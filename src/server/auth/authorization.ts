import "@tanstack/react-start/server-only";
import { setResponseStatus } from "@tanstack/react-start/server";
import { noStore, readSessionCookie } from "./cookies";
import { AuthenticationError, AuthorizationError } from "./errors";
import { findPrincipal } from "./session";

export async function currentPrincipal() {
  noStore();
  return findPrincipal(readSessionCookie());
}

export async function requireAuthenticated() {
  const principal = await currentPrincipal();
  if (!principal) {
    setResponseStatus(401);
    throw new AuthenticationError("Sign in is required.");
  }
  return principal;
}

export async function requireAdmin() {
  const principal = await requireAuthenticated();
  if (principal.role !== "admin") {
    setResponseStatus(403);
    throw new AuthorizationError();
  }
  return principal;
}
