import preview from "../../../../.storybook/preview";

const colors = [
  { name: "Canvas", token: "canvas", className: "bg-canvas text-ink border-divider" },
  { name: "Surface", token: "surface", className: "bg-surface text-ink border-divider" },
  {
    name: "Surface muted",
    token: "surface-muted",
    className: "bg-surface-muted text-ink border-divider",
  },
  { name: "Ink", token: "ink", className: "bg-ink text-surface border-ink" },
  {
    name: "Muted ink",
    token: "ink-muted",
    className: "bg-ink-muted text-surface border-ink-muted",
  },
  { name: "Accent", token: "accent", className: "bg-accent text-on-accent border-accent" },
  {
    name: "Accent soft",
    token: "accent-soft",
    className: "bg-accent-soft text-accent border-divider",
  },
  { name: "Danger", token: "danger", className: "bg-danger text-on-accent border-danger" },
  { name: "Focus", token: "focus", className: "bg-focus text-surface border-focus" },
];

function Palette() {
  return (
    <div className="max-w-4xl space-y-4">
      <h2 className="font-display text-2xl font-semibold">Meal Picker palette</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {colors.map(({ name, token, className }) => (
          <li
            key={token}
            className={`flex min-h-24 flex-col justify-end rounded-panel border p-4 ${className}`}
          >
            <span className="font-semibold">{name}</span>
            <code className="text-xs">{`--color-${token}`}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Typography() {
  return (
    <div className="max-w-3xl space-y-6 rounded-panel border border-divider bg-surface p-6 sm:p-8">
      <div className="space-y-2 border-b border-divider pb-5">
        <p className="text-sm font-semibold text-accent">Display / Georgia</p>
        <p className="font-display text-5xl leading-tight tracking-tight">
          Fresh from the kitchen.
        </p>
        <p className="font-display text-2xl">Today&apos;s menu</p>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-accent">Body / system sans</p>
        <p className="text-base">Seasonal meals, ready when you are.</p>
        <p className="text-sm text-ink-muted">Collection is available between 16:00 and 19:00.</p>
      </div>
    </div>
  );
}

const meta = preview.meta({ title: "Foundations/Theme", component: Palette });
export const Colors = meta.story({});

export const Type = meta.story({ render: () => <Typography /> });
