import { defineConfig, devices } from "@playwright/test";

if (
  !process.env.DATABASE_URL ||
  !new URL(process.env.DATABASE_URL).pathname.startsWith("/meal_picker_auth_test_") ||
  !process.env.AUTH_SETUP_SECRET ||
  !process.env.AUTH_ORIGIN
) {
  throw new Error("Run pnpm run test:auth to provision an isolated database and setup secret.");
}

const production = process.env.AUTH_TEST_PRODUCTION === "true";
const origin = process.env.AUTH_ORIGIN;
const port = new URL(origin).port;

export default defineConfig({
  testDir: "./e2e/auth",
  testMatch: production ? "**/production.spec.ts" : "**/*.spec.ts",
  testIgnore: production ? [] : "**/production.spec.ts",
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: origin,
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: production ? "node .output/server/index.mjs" : `pnpm dev --port ${port} --strictPort`,
    env: { NODE_ENV: production ? "production" : "development", PORT: port, HOST: "127.0.0.1" },
    url: origin,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 10000 },
  },
});
