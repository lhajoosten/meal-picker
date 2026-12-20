import "@tanstack/react-start/server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import { getServerEnv } from "../env";
import * as schema from "./schema";

export const db = drizzle(getServerEnv().DATABASE_URL, { schema });
