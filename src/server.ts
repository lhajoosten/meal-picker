import "reflect-metadata";
import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";

// Initialize the reflection polyfill before lazy WebAuthn handlers load certificate verification.
export default createServerEntry({ fetch: createStartHandler(defaultStreamHandler) });
