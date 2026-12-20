import preview from "../../../../.storybook/preview";
import { Grid } from "../layout";

const meals = ["Garden soup", "Harvest salad", "Herb pasta", "Daily special"];
const meta = preview.meta({
  title: "Layout/Grid",
  component: Grid,
  args: { columns: 3, gap: "md" },
  argTypes: {
    columns: { control: "inline-radio", options: [1, 2, 3, 4] },
    gap: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (args) => (
    <Grid {...args}>
      {meals.map((name) => (
        <section key={name} className="rounded-panel border border-divider bg-surface p-5">
          <h3 className="font-display text-xl">{name}</h3>
          <p className="mt-2 text-sm text-ink-muted">Available today</p>
        </section>
      ))}
    </Grid>
  ),
});

export const Responsive = meta.story({});
export const FourColumns = meta.story({ args: { columns: 4, gap: "lg" } });
export const SingleColumn = meta.story({ args: { columns: 1 } });
