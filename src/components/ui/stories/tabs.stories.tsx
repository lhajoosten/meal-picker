import preview from "../../../../.storybook/preview";
import { Tab, TabList, TabPanel, Tabs, type TabListProps, type TabsProps } from "../navigation";

interface TabsExampleProps extends TabsProps, Pick<TabListProps<object>, "variant" | "density"> {}

function TabsExample({ variant, density, ...props }: TabsExampleProps) {
  return (
    <Tabs {...props}>
      <TabList aria-label="Meal views" variant={variant} density={density}>
        <Tab id="today">Today</Tab>
        <Tab id="week">This week</Tab>
        <Tab id="archive" isDisabled>
          Archive
        </Tab>
      </TabList>
      <TabPanel id="today">Meals scheduled for today.</TabPanel>
      <TabPanel id="week">Meals scheduled for the week.</TabPanel>
      <TabPanel id="archive">Archived meals.</TabPanel>
    </Tabs>
  );
}

const meta = preview.meta({
  title: "Navigation/Tabs",
  component: TabsExample,
  args: {
    orientation: "horizontal",
    defaultSelectedKey: "today",
    variant: "segmented",
    density: "comfortable",
  },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    variant: { control: "inline-radio", options: ["segmented", "underline"] },
    density: { control: "inline-radio", options: ["comfortable", "compact"] },
  },
});

export const Horizontal = meta.story({});
export const Vertical = meta.story({ args: { orientation: "vertical" } });
export const WeekSelected = meta.story({ args: { defaultSelectedKey: "week" } });
export const Underline = meta.story({ args: { variant: "underline" } });
export const Compact = meta.story({ args: { density: "compact" } });
export const VerticalUnderline = meta.story({
  args: { variant: "underline", orientation: "vertical" },
});
