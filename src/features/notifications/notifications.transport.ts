export interface NotificationMessage {
  deliveryId: string;
  recipient: string;
  subject: string;
  body: string;
}

export type DeliveryOutcome = { status: "sent" | "retry" | "failed" | "uncertain" };

export interface NotificationTransport {
  // Implementations must preserve the stable delivery ID across attempts. Return
  // uncertain when submission may have succeeded and a safe retry is unavailable.
  send(message: NotificationMessage, signal: AbortSignal): Promise<DeliveryOutcome>;
}

export function createConsoleTransport(
  environment: "development" | "test" | "production",
): NotificationTransport {
  if (environment === "production") {
    throw new Error(
      "The console notification transport is available only in development and test.",
    );
  }
  return {
    async send(message, signal) {
      signal.throwIfAborted();
      // A local preview intentionally omits the recipient address.
      console.info(`[development email ${message.deliveryId}] ${message.subject}\n${message.body}`);
      return { status: "sent" };
    },
  };
}
