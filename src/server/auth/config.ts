import "@tanstack/react-start/server-only";
import { z } from "zod";
import { getServerEnv } from "../env";

const authOriginSchema = z.url().refine((value) => {
  if (!URL.canParse(value)) {
    return false;
  }
  const url = new URL(value);
  return (
    value === url.origin &&
    (url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost"))
  );
}, "Use an exact HTTPS origin or http://localhost for development");

export function getAuthConfig() {
  const env = getServerEnv();
  const origin = authOriginSchema.parse(env.AUTH_ORIGIN ?? "http://localhost:3000");
  const secure = env.NODE_ENV === "production" || origin.startsWith("https:");
  if (env.NODE_ENV === "production" && !env.AUTH_ORIGIN) {
    throw new Error("AUTH_ORIGIN must be configured in production");
  }
  return { origin, rpID: new URL(origin).hostname, secure, setupSecret: env.AUTH_SETUP_SECRET };
}
