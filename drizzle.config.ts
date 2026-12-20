import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig } from "drizzle-kit";
import { databaseUrlSchema } from "./src/server/env.schema";

if (existsSync(".env")) {
  loadEnvFile();
}

const databaseUrl = databaseUrlSchema.optional().parse(process.env.DATABASE_URL);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: databaseUrl ? { url: databaseUrl } : undefined,
});
