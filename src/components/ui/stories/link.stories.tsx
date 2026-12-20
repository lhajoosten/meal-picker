import preview from "../../../../.storybook/preview";
import { Anchor } from "../navigation";

const meta = preview.meta({
  title: "Navigation/Anchor",
  component: Anchor,
  args: { children: "View meal details", href: "#meal-details" },
  argTypes: { children: { control: "text" }, href: { control: "text" } },
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
export const CurrentPage = meta.story({
  args: { children: "Garden soup", "aria-current": "page", isDisabled: true },
});
