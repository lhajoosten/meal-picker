import { definePreview } from "@storybook/react-vite";
import addonDocs from "@storybook/addon-docs";
import addonA11y from "@storybook/addon-a11y";
import { I18nProvider } from "react-aria-components/I18nProvider";
import appCss from "../src/app.css?url";

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    options: {
      storySort: {
        order: [
          "Foundations",
          ["Meal Picker", "Theme", "Icons"],
          "Actions",
          "Forms",
          "Navigation",
          "Layout",
          "Data",
          "Overlays",
        ],
      },
    },
    // The canvas inherits the actual application's body and theme styles.
    backgrounds: { disable: true },
    controls: { matchers: { color: /(background|color)$/i } },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en">
        <link rel="stylesheet" href={appCss} precedence="default" />
        <Story />
      </I18nProvider>
    ),
  ],
});
