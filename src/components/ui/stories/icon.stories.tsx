import preview from "../../../../.storybook/preview";
import * as Icons from "../icon";

const meta = preview.meta({
  title: "Foundations/Icons",
  component: Icons.PlusIcon,
  args: { width: 24, height: 24, strokeWidth: 1.7 },
  argTypes: {
    width: { control: { type: "number", min: 12, max: 64 } },
    height: { control: { type: "number", min: 12, max: 64 } },
    strokeWidth: { control: { type: "range", min: 1, max: 4, step: 0.1 } },
    stroke: { control: "color" },
  },
});

export const SingleIcon = meta.story({ args: { stroke: "#43582c" } });
export const Library = meta.story({
  render: (args) => (
    <ul className="grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {Object.entries(Icons).map(([name, Icon]) => (
        <li
          key={name}
          className="flex min-w-0 items-center gap-3 rounded-control border border-divider bg-surface p-3 text-sm text-ink"
        >
          <Icon {...args} className="text-accent" />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  ),
});
