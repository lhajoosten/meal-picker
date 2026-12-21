import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { vi } from "vitest";

// Each integration suite gets a migrated database so workers cannot consume
// another suite's pending notifications. Only this generated database is removed.
async function createTestDatabase(connectionUrl: string) {
  const name = `meal_picker_test_${randomUUID().replaceAll("-", "")}`;
  const admin = postgres(connectionUrl, { max: 1 });
  const url = new URL(connectionUrl);
  url.pathname = `/${name}`;
  try {
    await admin`create database ${admin(name)}`;
    try {
      const client = postgres(url.toString());
      try {
        await migrate(drizzle(client), { migrationsFolder: "drizzle" });
      } finally {
        await client.end();
      }
    } catch (error) {
      await admin`drop database ${admin(name)} with (force)`;
      throw error;
    }
  } finally {
    await admin.end();
  }
  return {
    url: url.toString(),
    async dispose() {
      const connection = postgres(connectionUrl, { max: 1 });
      try {
        await connection`drop database ${connection(name)} with (force)`;
      } finally {
        await connection.end();
      }
    },
  };
}

export async function openTestDatabase(connectionUrl: string | undefined) {
  if (!connectionUrl) {
    throw new Error("TEST_DATABASE_URL is required.");
  }
  const test = await createTestDatabase(connectionUrl);
  vi.stubEnv("DATABASE_URL", test.url);
  try {
    const database = await import("../server/db");
    return {
      database,
      async dispose() {
        try {
          await database.db.$client.end();
        } finally {
          await test.dispose();
          vi.unstubAllEnvs();
        }
      },
    };
  } catch (error) {
    await test.dispose();
    vi.unstubAllEnvs();
    throw error;
  }
}
