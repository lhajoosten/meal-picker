import "@tanstack/react-start/server-only";
import { claimNotification, completeNotification } from "./notifications.repository";
import type { NotificationTransport } from "./notifications.transport";

export async function processNextNotification(transport: NotificationTransport) {
  const claim = await claimNotification();
  if (!claim) {
    return undefined;
  }
  if (claim.recipient === null || claim.subject === null || claim.body === null) {
    throw new Error("Pending notification content is missing.");
  }
  // The claim transaction has committed before any transport call. A stale
  // worker cannot overwrite the result of a newer claim.
  const outcome = await transport.send(
    { deliveryId: claim.id, recipient: claim.recipient, subject: claim.subject, body: claim.body },
    AbortSignal.timeout(30000),
  );
  const status = await completeNotification(claim, outcome);
  return { id: claim.id, status: status ?? "claim_lost", attempts: claim.attempts };
}
