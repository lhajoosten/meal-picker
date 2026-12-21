import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { currentPrincipal, requireAdmin } from "../../server/auth/authorization";
import { clearSessionCookie, noStore, readSessionCookie } from "../../server/auth/cookies";
import { revokeSession } from "../../server/auth/session";
import { beginSetup, finishSetup, setupStatus } from "../../server/auth/setup";
import { beginSignIn, finishSignIn } from "../../server/auth/sign-in";
import { authenticationSchema, registrationSchema, setupSchema } from "./auth.schema";

export const getCurrentPrincipal = createServerFn().handler(() => currentPrincipal());

export const adminMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const principal = await requireAdmin();
  return next({ context: { principal } });
});

export const getAdminPrincipal = createServerFn()
  .middleware([adminMiddleware])
  .handler(({ context }) => context.principal);

export const getSetupStatus = createServerFn().handler(() => {
  noStore();
  return setupStatus();
});

export const startOwnerSetup = createServerFn({ method: "POST" })
  .validator(setupSchema)
  .handler(async ({ data }) => {
    noStore();
    const { extensions: _extensions, ...options } = await beginSetup(data);
    return options;
  });

export const completeOwnerSetup = createServerFn({ method: "POST" })
  .validator(registrationSchema)
  .handler(async ({ data }) => {
    noStore();
    await finishSetup(data);
  });

export const startSignIn = createServerFn({ method: "POST" }).handler(async () => {
  noStore();
  const { extensions: _extensions, ...options } = await beginSignIn();
  return options;
});

export const completeSignIn = createServerFn({ method: "POST" })
  .validator(authenticationSchema)
  .handler(async ({ data }) => {
    noStore();
    await finishSignIn(data);
  });

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  noStore();
  await revokeSession(readSessionCookie());
  clearSessionCookie();
});
