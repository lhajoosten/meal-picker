import { tv, type VariantProps } from "tailwind-variants/lite";

/** Selection and text fields share sizing and surface treatments. */
export const fieldStyles = tv({
  variants: {
    controlSize: { sm: "mp-field-sm", md: "", lg: "mp-field-lg" },
    variant: { outline: "", filled: "mp-field-filled" },
  },
  defaultVariants: { controlSize: "md", variant: "outline" },
});

type FieldVariants = VariantProps<typeof fieldStyles>;
export type ControlSize = NonNullable<FieldVariants["controlSize"]>;
export type FieldVariant = NonNullable<FieldVariants["variant"]>;
export interface FieldAppearanceProps {
  controlSize?: ControlSize;
  variant?: FieldVariant;
}
