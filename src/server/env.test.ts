import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { getServerEnv } from "./env";

describe("server environment", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(["postgres", "postgresql"])("accepts a %s connection URL", (protocol) => {
    const url = `${protocol}://user:password@localhost:5432/meal_picker`;
    vi.stubEnv("DATABASE_URL", url);
    vi.stubEnv("NODE_ENV", "production");

    expect(getServerEnv()).toMatchObject({ DATABASE_URL: url, NODE_ENV: "production" });
  });

  it.each(["", "not-a-url", "https://localhost/meal_picker", "postgres:invalid"])(
    "rejects an invalid connection URL (%s)",
    (url) => {
      vi.stubEnv("DATABASE_URL", url);

      expect(() => getServerEnv()).toThrow(ZodError);
    },
  );
});
