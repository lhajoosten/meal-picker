import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteCookie, setCookie } from "@tanstack/react-start/server";
import { clearSessionCookie, writeSessionCookie } from "./cookies";
import { getAuthConfig } from "./config";

vi.mock("@tanstack/react-start/server", () => ({
  setCookie: vi.fn<typeof setCookie>(),
  deleteCookie: vi.fn<typeof deleteCookie>(),
}));

describe("auth browser configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it.each([
    ["development", "http://localhost:3000", false],
    ["production", "https://meals.example.com", true],
    ["production", "http://localhost:8080", true],
  ] as const)(
    "uses consistent session cookie attributes in %s at %s",
    (environment, origin, secure) => {
      vi.stubEnv("DATABASE_URL", "postgres://localhost/meal_picker");
      vi.stubEnv("AUTH_ORIGIN", origin);
      vi.stubEnv("NODE_ENV", environment);
      writeSessionCookie("opaque-token");
      const attributes = { httpOnly: true, secure, sameSite: "lax", path: "/" };
      expect(setCookie).toHaveBeenCalledWith("meal_picker_session", "opaque-token", {
        ...attributes,
        maxAge: 43200,
      });
      clearSessionCookie();
      expect(deleteCookie).toHaveBeenCalledWith("meal_picker_session", attributes);
    },
  );

  it.each([
    "http://meals.example.com",
    "https://meals.example.com/path",
    "https://user@meals.example.com",
    "invalid",
  ])("rejects an invalid browser origin (%s)", (origin) => {
    vi.stubEnv("DATABASE_URL", "postgres://localhost/meal_picker");
    vi.stubEnv("AUTH_ORIGIN", origin);
    vi.stubEnv("NODE_ENV", "production");
    expect(() => getAuthConfig()).toThrow(/Use an exact HTTPS origin|Invalid URL/);
  });
});
