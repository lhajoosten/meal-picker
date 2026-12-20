import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { Select, type SelectOption, type SelectionMode } from "../selection";

const mealOptions: SelectOption[] = [
  { id: "soup", label: "Garden soup" },
  { id: "salad", label: "Harvest salad" },
  { id: "pasta", label: "Herb pasta" },
  { id: "special", label: "Daily special", isDisabled: true },
];

const meta = preview.meta({
  title: "Forms/Select",
  component: Select<SelectOption, SelectionMode>,
  args: { label: "Meal", items: mealOptions, placeholder: "Choose a meal", onChange: fn() },
  argTypes: {
    controlSize: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["outline", "filled"] },
    label: { control: "text" },
    isRequired: { control: "boolean" },
    isInvalid: { control: "boolean" },
    isDisabled: { control: "boolean" },
    description: { control: "text" },
    errorMessage: { control: "text" },
    selectionMode: { control: false },
    value: { control: false },
    placeholder: { control: "text" },
    emptyMessage: { control: "text" },
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
});

export const Single = meta.story({ args: { selectionMode: "single" } });
export const Multiple = meta.story({
  args: {
    selectionMode: "multiple",
    label: "Included meals",
    placeholder: "Choose meals",
    defaultValue: ["soup", "salad"],
  },
});
export const Selected = meta.story({ args: { defaultValue: "soup" } });
export const Invalid = meta.story({
  args: { isRequired: true, isInvalid: true, errorMessage: "Choose a meal." },
});
export const Disabled = meta.story({ args: { isDisabled: true } });
export const Empty = meta.story({ args: { items: [] } });

export const Compact = meta.story({ args: { controlSize: "sm" } });
export const FilledSurface = meta.story({ args: { controlSize: "lg", variant: "filled" } });
