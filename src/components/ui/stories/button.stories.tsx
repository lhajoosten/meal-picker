import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { Button } from "../button";
import { PlusIcon } from "../icon/plus";

const meta = preview.meta({
  title: "Actions/Button",
  component: Button,
  args: {
    children: "Add meal",
    variant: "primary",
    size: "md",
    isDisabled: false,
    isPending: false,
    onPress: fn(),
  },
  argTypes: {
    children: { control: "text" },
    isDisabled: { control: "boolean" },
    isPending: { control: "boolean" },
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "soft", "quiet", "danger", "danger-quiet"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    fullWidth: { control: "boolean" },
  },
});

export const Primary = meta.story({ args: { variant: "primary" } });
export const Secondary = meta.story({ args: { variant: "secondary", children: "Preview meal" } });
export const Quiet = meta.story({ args: { variant: "quiet", children: "Cancel" } });
export const Danger = meta.story({ args: { variant: "danger", children: "Remove meal" } });
export const Small = meta.story({ args: { size: "sm" } });
export const Large = meta.story({ args: { size: "lg" } });
export const Disabled = meta.story({ args: { isDisabled: true } });
export const Pending = meta.story({ args: { children: "Saving meal", isPending: true } });
export const WithIcon = meta.story({
  argTypes: { children: { control: false } },
  render: (args) => (
    <Button {...args}>
      <PlusIcon /> Add meal
    </Button>
  ),
});

export const Soft = meta.story({ args: { variant: "soft", children: "View ingredients" } });
export const DangerQuiet = meta.story({
  args: { variant: "danger-quiet", children: "Remove meal" },
});
export const FullWidth = meta.story({
  args: { fullWidth: true, size: "lg", children: "Review order" },
});
