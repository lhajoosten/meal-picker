import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin, requireAuthenticated } from "../../server/auth/authorization";
import {
  getOrderNotificationStatuses,
  resendConfirmationSchema,
  resendOrderConfirmation,
} from "./order-notifications.server";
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

export const resendCustomerOrderConfirmation = createServerFn({ method: "POST" })
  .validator(resendConfirmationSchema)
  .handler(async ({ data }) => resendOrderConfirmation(await requireAdmin(), data));

export const getCustomerOrderNotificationStatuses = createServerFn()
  .validator(z.uuid())
  .handler(async ({ data }) => getOrderNotificationStatuses(await requireAdmin(), data));
