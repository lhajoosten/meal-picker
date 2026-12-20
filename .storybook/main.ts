import { defineMain } from "@storybook/react-vite/node";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../src/components/ui/stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  core: {
    // The application Vite config includes TanStack Start and Nitro server plugins.
    builder: { name: "@storybook/builder-vite", options: { viteConfigPath: null } },
    disableTelemetry: true,
  },
  viteFinal(config) {
    return mergeConfig(config, { plugins: [tailwindcss()] });
  },
});
