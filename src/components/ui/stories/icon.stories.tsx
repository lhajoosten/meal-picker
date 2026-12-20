import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { TextInput } from "../form";
import * as Icons from "../icon";
import { iconGroups } from "./icon-library.story-data";

const iconsByName = { ...Icons };

const meta = preview.meta({
  title: "Foundations/Icons",
  component: Icons.PlusIcon,
  args: { width: 24, height: 24, strokeWidth: 1.75 },
  argTypes: {
    width: { control: { type: "number", min: 12, max: 64 } },
    height: { control: { type: "number", min: 12, max: 64 } },
    strokeWidth: { control: { type: "range", min: 1, max: 4, step: 0.1 } },
    color: { control: "color" },
    stroke: { control: "color" },
  },
});

function IconLibrary(props: Icons.IconProps) {
  const [query, setQuery] = useState("");
  const search = query.toLowerCase().replace(/[\s_-]+/g, "");
  const groups = Object.entries(iconGroups).map(([category, names]) => ({
    category,
    names: names.filter((name) => name.toLowerCase().includes(search)),
  }));
  const count = groups.reduce((total, group) => total + group.names.length, 0);

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <TextInput
          className="w-full max-w-sm"
          label="Search icons"
          placeholder="Calendar, arrow, meal…"
          type="search"
          value={query}
          onChange={setQuery}
        />
        <output className="text-sm text-ink-muted">
          {count} {count === 1 ? "icon" : "icons"}
        </output>
      </div>
      {groups
        .filter(({ names }) => names.length > 0)
        .map(({ category, names }) => (
          <section key={category} className="grid gap-3" aria-label={category}>
            <h2 className="font-display text-xl text-ink">{category}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {names.map((name) => {
                const Icon = iconsByName[name];
                return (
                  <li
                    key={name}
                    className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-control border border-divider bg-surface px-2 py-4 text-ink"
                  >
                    <div className="grid min-h-16 w-full place-items-center text-accent">
                      <Icon {...props} />
                    </div>
                    <span className="w-full text-center font-mono text-xs break-words">{name}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      {count === 0 && <p className="text-ink-muted">No icons match your search.</p>}
    </div>
  );
}

export const SingleIcon = meta.story({ args: { color: "#43582c" } });
export const Library = meta.story({
  args: { width: 32, height: 32 },
  render: (args) => <IconLibrary {...args} />,
});
