import type { ReactNode, Ref } from "react";
import { Form as AriaForm, type FormProps as AriaFormProps } from "react-aria-components/Form";
import {
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components/TextField";
import { Input as AriaInput, type InputProps as AriaInputProps } from "react-aria-components/Input";
import {
  TextArea as AriaTextArea,
  type TextAreaProps as AriaTextAreaProps,
} from "react-aria-components/TextArea";
import { FieldError, type FieldErrorProps } from "react-aria-components/FieldError";
import { Label, type LabelProps } from "react-aria-components/Label";
import { Text, type TextProps } from "react-aria-components/Text";
import { classes, styledClass } from "./classes";
import { fieldStyles, type FieldAppearanceProps } from "./field.styles";

export { FieldError, Label, Text, type FieldErrorProps, type LabelProps, type TextProps };

export interface FormProps extends AriaFormProps {
  ref?: Ref<HTMLFormElement>;
}
export function Form({ className, ...props }: FormProps) {
  return <AriaForm {...props} className={classes("react-aria-Form", className)} />;
}

export interface TextFieldProps extends AriaTextFieldProps, FieldAppearanceProps {
  ref?: Ref<HTMLDivElement>;
}
export function TextField({ className, controlSize, variant, ...props }: TextFieldProps) {
  return (
    <AriaTextField
      {...props}
      className={styledClass(
        classes("react-aria-TextField", fieldStyles({ controlSize, variant })),
        className,
      )}
    />
  );
}

export interface InputProps extends AriaInputProps {
  ref?: Ref<HTMLInputElement>;
}
export function Input({ className, ...props }: InputProps) {
  return <AriaInput {...props} className={styledClass("react-aria-Input", className)} />;
}

export interface TextAreaProps extends AriaTextAreaProps {
  ref?: Ref<HTMLTextAreaElement>;
}
export function TextArea({ className, ...props }: TextAreaProps) {
  return <AriaTextArea {...props} className={styledClass("react-aria-TextArea", className)} />;
}

export interface FieldContent {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: FieldErrorProps["children"];
}

export function FieldFeedback({ description, errorMessage }: Omit<FieldContent, "label">) {
  return (
    <>
      {description != null && <Text slot="description">{description}</Text>}
      <FieldError>{errorMessage}</FieldError>
    </>
  );
}

export interface TextInputProps extends Omit<TextFieldProps, "children">, FieldContent {
  placeholder?: string;
}
export function TextInput({
  label,
  description,
  errorMessage,
  placeholder,
  ...props
}: TextInputProps) {
  return (
    <TextField {...props}>
      <Label>{label}</Label>
      <Input placeholder={placeholder} />
      <FieldFeedback description={description} errorMessage={errorMessage} />
    </TextField>
  );
}

export interface TextAreaFieldProps extends TextInputProps {
  rows?: number;
}
export function TextAreaField({
  label,
  description,
  errorMessage,
  placeholder,
  rows = 4,
  ...props
}: TextAreaFieldProps) {
  return (
    <TextField {...props}>
      <Label>{label}</Label>
      <TextArea rows={rows} placeholder={placeholder} />
      <FieldFeedback description={description} errorMessage={errorMessage} />
    </TextField>
  );
}
