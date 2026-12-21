import { setTimeout as delay } from "node:timers/promises";
import {
  createConsoleTransport,
  processNextNotification,
  pruneNotificationContent,
} from "../features/notifications";
import { db } from "./db";
import { getServerEnv } from "./env";

const stop = new AbortController();
process.once("SIGINT", () => stop.abort());
process.once("SIGTERM", () => stop.abort());

try {
  const transport = createConsoleTransport(getServerEnv().NODE_ENV);
  let nextPrune = 0;
  do {
    if (Date.now() >= nextPrune) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- Prune before processing the next delivery.
      await pruneNotificationContent();
      nextPrune = Date.now() + 3600000;
    }
    // oxlint-disable-next-line eslint/no-await-in-loop -- The worker processes one claim at a time.
    const result = await processNextNotification(transport);
    if (result) {
      console.info("Notification attempt", result);
    } else if (!process.argv.includes("--once")) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- Avoid busy polling while the queue is empty.
      await delay(1000);
    }
  } while (!stop.signal.aborted && !process.argv.includes("--once"));
} finally {
  await db.$client.end();
}
