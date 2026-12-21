import { redirect } from "@tanstack/react-router";
import { getCurrentPrincipal, getSetupStatus } from "./auth.functions";

export async function requireAdminRoute() {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    throw redirect({ to: "/sign-in" });
  }
  if (principal.role !== "admin") {
    throw redirect({ to: "/" });
  }
}

export async function loadSignIn() {
  const principal = await getCurrentPrincipal();
  if (principal?.role === "admin") {
    throw redirect({ to: "/admin" });
  }
  const setup = await getSetupStatus();
  if (setup === "available") {
    throw redirect({ to: "/setup" });
  }
  return setup;
}

export async function loadSetup() {
  const status = await getSetupStatus();
  if (status === "initialized") {
    throw redirect({ to: "/sign-in" });
  }
  return status;
}
