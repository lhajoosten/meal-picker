import { defineConfig, devices } from "@playwright/test";

if (
  !process.env.DATABASE_URL ||
  !new URL(process.env.DATABASE_URL).pathname.startsWith("/meal_picker_auth_test_") ||
  !process.env.AUTH_SETUP_SECRET
) {
  throw new Error("Run pnpm run test:auth to provision an isolated database and setup secret.");
}

export default defineConfig({
  testDir: "./e2e/auth",
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "pnpm dev --port 3100 --strictPort",
    url: "http://localhost:3100",
    reuseExistingServer: false,
  },
});
