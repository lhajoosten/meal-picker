import preview from "../../../../.storybook/preview";
import { Tab, TabList, TabPanel, Tabs } from "../navigation";

const meta = preview.meta({
  title: "Navigation/Tabs",
  component: Tabs,
  args: { orientation: "horizontal", defaultSelectedKey: "today" },
  argTypes: { orientation: { control: "inline-radio", options: ["horizontal", "vertical"] } },
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Meal views">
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
  ),
});

export const Horizontal = meta.story({});
export const Vertical = meta.story({ args: { orientation: "vertical" } });
export const WeekSelected = meta.story({ args: { defaultSelectedKey: "week" } });
