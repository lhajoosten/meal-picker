import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";

// Serve test-only component fixtures without adding application routes.
export default defineConfig({
  plugins: [tailwindcss(), viteReact()],
});
