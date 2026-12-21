import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthenticated } from "../../server/auth/authorization";
import { cancelOrder, confirmOrder, editOrder, getOrder } from "./orders.server";
import { cancelOrderSchema, confirmOrderSchema, editOrderSchema } from "./orders.schema";

export const confirmCustomerOrder = createServerFn({ method: "POST" })
  .validator(confirmOrderSchema)
  .handler(async ({ data }) => confirmOrder(await requireAuthenticated(), data));
export const editCustomerOrder = createServerFn({ method: "POST" })
  .validator(editOrderSchema)
  .handler(async ({ data }) => editOrder(await requireAuthenticated(), data));
export const cancelCustomerOrder = createServerFn({ method: "POST" })
  .validator(cancelOrderSchema)
  .handler(async ({ data }) => cancelOrder(await requireAuthenticated(), data));
export const getCustomerOrder = createServerFn()
  .validator(z.uuid())
  .handler(async ({ data }) => getOrder(await requireAuthenticated(), data));
