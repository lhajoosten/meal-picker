import type { Ref } from "react";
import {
  Select as AriaSelect,
  SelectValue,
  type SelectProps as AriaSelectProps,
} from "react-aria-components/Select";
import {
  ComboBox as AriaComboBox,
  ComboBoxValue,
  type ComboBoxProps as AriaComboBoxProps,
} from "react-aria-components/ComboBox";
import { ListBox, ListBoxItem, type Key } from "react-aria-components/ListBox";
import { Popover } from "react-aria-components/Popover";
import { useCallback } from "react";
import { Button, IconButton } from "./button";
import { CheckIcon } from "./icon/check";
import { ChevronDownIcon } from "./icon/chevron-down";
import { SearchIcon } from "./icon/search";
import { FieldFeedback, Input, Label, type FieldContent } from "./form";
import { styledClass } from "./classes";

export type SelectionMode = "single" | "multiple";
export interface SelectOption {
  id: Key;
  label: string;
  isDisabled?: boolean;
}

interface OptionListProps<T extends SelectOption> {
  items?: Iterable<T>;
  emptyMessage?: string;
}

function renderOption<T extends SelectOption>(item: T) {
  return (
    <ListBoxItem id={item.id} textValue={item.label} isDisabled={item.isDisabled}>
      <span>{item.label}</span>
      <CheckIcon className="mp-option-check" />
    </ListBoxItem>
  );
}

function OptionList<T extends SelectOption>({
  items,
  emptyMessage = "No options found.",
}: OptionListProps<T>) {
  const renderEmptyState = useCallback(() => emptyMessage, [emptyMessage]);
  return (
    <ListBox<T> items={items} renderEmptyState={renderEmptyState}>
      {renderOption}
    </ListBox>
  );
}

export interface SelectProps<T extends SelectOption, M extends SelectionMode = "single">
  extends Omit<AriaSelectProps<T, M>, "children">, FieldContent {
  items: Iterable<T>;
  emptyMessage?: string;
  ref?: Ref<HTMLDivElement>;
}

/** React Aria's mode-specific value type distinguishes one key from multiple keys. */
export function Select<T extends SelectOption, M extends SelectionMode = "single">({
  label,
  description,
  errorMessage,
  items,
  emptyMessage,
  className,
  ...props
}: SelectProps<T, M>) {
  return (
    <AriaSelect<T, M> {...props} className={styledClass("react-aria-Select", className)}>
      <Label>{label}</Label>
      <Button variant="secondary" className="mp-select-trigger">
        <SelectValue />
        <ChevronDownIcon />
      </Button>
      <FieldFeedback description={description} errorMessage={errorMessage} />
      <Popover className="react-aria-Popover mp-selection-popover">
        <OptionList items={items} emptyMessage={emptyMessage} />
      </Popover>
    </AriaSelect>
  );
}

export interface ComboBoxProps<T extends SelectOption, M extends SelectionMode = "single">
  extends Omit<AriaComboBoxProps<T, M>, "children">, FieldContent {
  placeholder?: string;
  emptyMessage?: string;
  ref?: Ref<HTMLDivElement>;
}

/** Default items are filtered locally; controlled items can be supplied for remote search. */
export function ComboBox<T extends SelectOption, M extends SelectionMode = "single">({
  label,
  description,
  errorMessage,
  placeholder,
  emptyMessage,
  allowsEmptyCollection = true,
  className,
  ...props
}: ComboBoxProps<T, M>) {
  return (
    <AriaComboBox<T, M>
      {...props}
      allowsEmptyCollection={allowsEmptyCollection}
      className={styledClass("react-aria-ComboBox", className)}
    >
      <Label>{label}</Label>
      <div className="mp-combobox-control">
        <SearchIcon />
        <Input placeholder={placeholder} />
        <IconButton icon={ChevronDownIcon} aria-label="Show options" />
      </div>
      {props.selectionMode === "multiple" && <ComboBoxValue placeholder="No options selected" />}
      <FieldFeedback description={description} errorMessage={errorMessage} />
      <Popover className="react-aria-Popover mp-selection-popover">
        <OptionList<T> emptyMessage={emptyMessage} />
      </Popover>
    </AriaComboBox>
  );
}
