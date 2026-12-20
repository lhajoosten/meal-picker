import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { TextAreaField } from "../form";

const meta = preview.meta({
  title: "Forms/Text area",
  component: TextAreaField,
  args: {
    label: "Kitchen notes",
    name: "notes",
    placeholder: "Preparation or serving notes",
    rows: 4,
    onChange: fn(),
  },
  argTypes: {
    controlSize: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["outline", "filled"] },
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
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({});
export const Filled = meta.story({ args: { defaultValue: "Serve warm with fresh herbs." } });
export const Invalid = meta.story({
  args: { isInvalid: true, errorMessage: "Enter at least three characters.", isRequired: true },
});
export const Disabled = meta.story({ args: { isDisabled: true, defaultValue: "Serve warm." } });

export const Compact = meta.story({ args: { controlSize: "sm" } });
export const FilledSurface = meta.story({ args: { controlSize: "lg", variant: "filled" } });
