import "@tanstack/react-start/server-only";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { z } from "zod";
import { databaseUrlSchema } from "./env.schema";

const serverEnvSchema = z.object({
  DATABASE_URL: databaseUrlSchema,
  AUTH_ORIGIN: z.string().optional(),
  AUTH_SETUP_SECRET: z.string().min(32).max(1024).optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export function getServerEnv() {
  if (existsSync(".env")) {
    loadEnvFile();
  }
  return serverEnvSchema.parse(process.env);
}
