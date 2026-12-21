import "@tanstack/react-start/server-only";
import {
  deleteCookie,
  getCookie,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { getAuthConfig } from "./config";
import { ceremonyLifetime, sessionLifetime } from "./secrets";

const sessionCookie = "meal_picker_session";
const ceremonyCookie = "meal_picker_ceremony";

function cookieOptions() {
  return { httpOnly: true, secure: getAuthConfig().secure, sameSite: "lax" as const, path: "/" };
}

export function noStore() {
  setResponseHeader("Cache-Control", "no-store");
}

function readOpaqueToken(name: string) {
  const token = getCookie(name);
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : undefined;
}

export function readSessionCookie() {
  return readOpaqueToken(sessionCookie);
}

export function writeSessionCookie(token: string) {
  setCookie(sessionCookie, token, { ...cookieOptions(), maxAge: sessionLifetime });
}

export function clearSessionCookie() {
  deleteCookie(sessionCookie, cookieOptions());
}

export function writeCeremonyCookie(token: string) {
  setCookie(ceremonyCookie, token, { ...cookieOptions(), maxAge: ceremonyLifetime });
}

export function takeCeremonyCookie() {
  const token = readOpaqueToken(ceremonyCookie);
  deleteCookie(ceremonyCookie, cookieOptions());
  return token;
}
