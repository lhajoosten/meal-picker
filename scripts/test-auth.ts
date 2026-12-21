import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const connectionUrl = process.env.AUTH_TEST_DATABASE_URL;
if (!connectionUrl) {
  throw new Error(
    "Set AUTH_TEST_DATABASE_URL to a PostgreSQL connection with permission to create a test database.",
  );
}

const databaseName = `meal_picker_auth_test_${randomUUID().replaceAll("-", "")}`;
const administrator = postgres(connectionUrl, { max: 1 });
const testUrl = new URL(connectionUrl);
testUrl.pathname = `/${databaseName}`;

try {
  await administrator`create database ${administrator(databaseName)}`;
  try {
    const client = postgres(testUrl.toString());
    try {
      await migrate(drizzle(client), { migrationsFolder: "drizzle" });
    } finally {
      await client.end();
    }
    const result = spawnSync(
      "pnpm",
      [
        "exec",
        "playwright",
        "test",
        "--config",
        "playwright.auth.config.ts",
        ...process.argv.slice(2),
      ],
      {
        stdio: "inherit",
        env: {
          ...process.env,
          DATABASE_URL: testUrl.toString(),
          AUTH_ORIGIN: "http://localhost:3100",
          AUTH_SETUP_SECRET: randomUUID() + randomUUID(),
        },
      },
    );
    if (result.error) {
      throw result.error;
    }
    process.exitCode = result.status ?? 1;
  } finally {
    await administrator`drop database ${administrator(databaseName)} with (force)`;
  }
} finally {
  await administrator.end();
}
