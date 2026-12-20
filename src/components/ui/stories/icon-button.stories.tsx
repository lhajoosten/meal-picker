import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { IconButton } from "../button";
import { EditIcon, MoreIcon, PlusIcon, TrashIcon } from "../icon";

const meta = preview.meta({
  title: "Actions/Icon button",
  component: IconButton,
  args: {
    icon: PlusIcon,
    "aria-label": "Add meal",
    variant: "quiet",
    size: "md",
    isDisabled: false,
    isPending: false,
    onPress: fn(),
  },
  argTypes: {
    icon: { control: false },
    iconProps: { control: "object" },
    "aria-label": { control: "text" },
    isDisabled: { control: "boolean" },
    isPending: { control: "boolean" },
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "soft", "quiet", "danger", "danger-quiet"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    shape: { control: "inline-radio", options: ["square", "circle"] },
  },
});

export const Default = meta.story({ args: { icon: PlusIcon } });
export const Secondary = meta.story({
  args: { icon: EditIcon, "aria-label": "Edit meal", variant: "secondary" },
});
export const Danger = meta.story({
  args: { icon: TrashIcon, "aria-label": "Remove meal", variant: "danger" },
});
export const Disabled = meta.story({
  args: { icon: MoreIcon, "aria-label": "More actions", isDisabled: true },
});
export const CustomSvg = meta.story({
  args: {
    icon: MoreIcon,
    "aria-label": "More actions",
    iconProps: { width: 24, height: 24, strokeWidth: 2 },
  },
});

export const Circular = meta.story({ args: { shape: "circle", variant: "soft" } });
