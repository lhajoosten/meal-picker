import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { TextInput } from "../form";

const meta = preview.meta({
  title: "Forms/Text input",
  component: TextInput,
  args: {
    label: "Meal name",
    name: "name",
    placeholder: "e.g. Garden soup",
    description: "Choose a name for the menu.",
    onChange: fn(),
    onBlur: fn(),
  },
  argTypes: {
    label: { control: "text" },
    isRequired: { control: "boolean" },
    isInvalid: { control: "boolean" },
    isDisabled: { control: "boolean" },
    isReadOnly: { control: "boolean" },
    description: { control: "text" },
    errorMessage: { control: "text" },
    value: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({});
export const Required = meta.story({ args: { isRequired: true } });
export const Filled = meta.story({ args: { defaultValue: "Garden soup" } });
export const Invalid = meta.story({
  args: { isRequired: true, isInvalid: true, errorMessage: "Enter a meal name." },
});
export const Disabled = meta.story({ args: { isDisabled: true, defaultValue: "Garden soup" } });
export const ReadOnly = meta.story({ args: { isReadOnly: true, defaultValue: "Garden soup" } });
