import { defineConfig } from "vite";

export default defineConfig({
  build: {
    ssr: "src/server/notification-worker.ts",
    outDir: "dist/notification-worker",
    target: "node26",
  },
});
