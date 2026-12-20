import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { ComboBox, type SelectOption, type SelectionMode } from "../selection";

const mealOptions: SelectOption[] = [
  { id: "soup", label: "Garden soup" },
  { id: "salad", label: "Harvest salad" },
  { id: "pasta", label: "Herb pasta" },
  { id: "special", label: "Daily special", isDisabled: true },
];

const meta = preview.meta({
  title: "Forms/Searchable select",
  component: ComboBox<SelectOption, SelectionMode>,
  args: {
    label: "Find a meal",
    defaultItems: mealOptions,
    placeholder: "Search meals",
    onChange: fn(),
    onInputChange: fn(),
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
    selectionMode: { control: false },
    value: { control: false },
    placeholder: { control: "text" },
    emptyMessage: { control: "text" },
    inputValue: { control: false },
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
    label: "Find multiple meals",
    defaultValue: ["soup", "salad"],
  },
});
export const NoResults = meta.story({
  args: { defaultItems: [], emptyMessage: "No meals match your search.", menuTrigger: "focus" },
});
export const Invalid = meta.story({
  args: { isRequired: true, isInvalid: true, errorMessage: "Select a meal." },
});
export const Disabled = meta.story({ args: { isDisabled: true } });

export const Compact = meta.story({ args: { controlSize: "sm" } });
export const FilledSurface = meta.story({ args: { controlSize: "lg", variant: "filled" } });
