import { z } from "zod";

const positiveInteger = z.int().positive().max(2147483647);
const additionSchema = z.object({
  menuItemId: z.uuid(),
  quantity: positiveInteger,
  expectedPriceCents: positiveInteger,
});
const removalSchema = z.object({ orderLineId: z.uuid(), quantity: positiveInteger });

function uniqueBy<T>(values: T[], key: (value: T) => string) {
  return new Set(values.map(key)).size === values.length;
}

const confirmation = z.object({
  dayId: z.uuid(),
  idempotencyKey: z.uuid(),
  contactEmail: z.email().max(320),
  lines: z
    .array(additionSchema)
    .min(1)
    .refine((lines) => uniqueBy(lines, (line) => line.menuItemId), "One selection per menu item"),
});

export const confirmOrderSchema = z.discriminatedUnion("channel", [
  confirmation.extend({ channel: z.literal("online") }),
  confirmation.extend({ channel: z.literal("telephone"), customerId: z.uuid() }),
]);

export const editOrderSchema = z
  .object({
    orderId: z.uuid(),
    idempotencyKey: z.uuid(),
    expectedVersion: positiveInteger,
    additions: z
      .array(additionSchema)
      .refine((lines) => uniqueBy(lines, (line) => line.menuItemId)),
    removals: z.array(removalSchema).refine((lines) => uniqueBy(lines, (line) => line.orderLineId)),
  })
  .refine(
    (value) => value.additions.length + value.removals.length > 0,
    "An edit must change at least one line",
  );

export const cancelOrderSchema = z.object({
  orderId: z.uuid(),
  idempotencyKey: z.uuid(),
  expectedVersion: positiveInteger,
});

export type ConfirmOrder = z.infer<typeof confirmOrderSchema>;
export type EditOrder = z.infer<typeof editOrderSchema>;
export type CancelOrder = z.infer<typeof cancelOrderSchema>;
export type Addition = z.infer<typeof additionSchema>;

// Principals are supplied only by trusted server-side authentication adapters.
export interface OrderPrincipal {
  id: string;
  role: "admin" | "user";
}
