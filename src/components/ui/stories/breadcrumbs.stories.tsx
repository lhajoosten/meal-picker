import preview from "../../../../.storybook/preview";
import { Anchor, Breadcrumb, Breadcrumbs } from "../navigation";

const meta = preview.meta({
  title: "Navigation/Breadcrumbs",
  component: Breadcrumbs,
  args: { "aria-label": "Meal navigation" },
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumb>
        <Anchor href="#home">Home</Anchor>
      </Breadcrumb>
      <Breadcrumb>
        <Anchor href="#meals">Meals</Anchor>
      </Breadcrumb>
      <Breadcrumb>
        <Anchor>Garden soup</Anchor>
      </Breadcrumb>
    </Breadcrumbs>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
