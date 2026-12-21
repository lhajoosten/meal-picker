import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "../../server/auth/authorization";
import { changeDailyCapacity, changeMealCapacity } from "./menu.server";

const capacityInput = z.object({ id: z.uuid(), capacity: z.int().positive().max(2147483647) });
export const setDailyCapacity = createServerFn({ method: "POST" })
  .validator(capacityInput)
  .handler(async ({ data }) => changeDailyCapacity(await requireAdmin(), data));
export const setMealCapacity = createServerFn({ method: "POST" })
  .validator(capacityInput)
  .handler(async ({ data }) => changeMealCapacity(await requireAdmin(), data));
