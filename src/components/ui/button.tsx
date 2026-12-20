import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components/Button";
import type { Ref } from "react";
import { tv, type VariantProps } from "tailwind-variants/lite";
import { styledClass } from "./classes";
import type { IconComponent, IconProps } from "./icon";

const buttonStyles = tv({
  base: "react-aria-Button",
  variants: {
    variant: {
      primary: "mp-button-primary",
      secondary: "mp-button-secondary",
      soft: "mp-button-soft",
      quiet: "mp-button-quiet",
      danger: "mp-button-danger",
      "danger-quiet": "mp-button-danger-quiet",
    },
    size: { sm: "mp-button-sm", md: "mp-button-md", lg: "mp-button-lg" },
    fullWidth: { true: "mp-button-full-width" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

const iconButtonStyles = tv({
  base: "mp-icon-button",
  variants: { shape: { square: "", circle: "mp-icon-button-circle" } },
  defaultVariants: { shape: "square" },
});

type ButtonVariants = VariantProps<typeof buttonStyles>;
export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;
export type ButtonSize = NonNullable<ButtonVariants["size"]>;
export type IconButtonShape = NonNullable<VariantProps<typeof iconButtonStyles>["shape"]>;

export interface ButtonProps extends AriaButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ variant, size, fullWidth, className, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={styledClass(buttonStyles({ variant, size, fullWidth }), className)}
    />
  );
}

export interface IconButtonProps extends Omit<
  ButtonProps,
  "children" | "aria-label" | "fullWidth"
> {
  icon: IconComponent;
  shape?: IconButtonShape;
  iconProps?: IconProps;
  "aria-label": string;
}

export function IconButton({
  icon: Icon,
  iconProps,
  shape,
  className,
  variant = "quiet",
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      variant={variant}
      className={styledClass(iconButtonStyles({ shape }), className)}
    >
      <Icon {...iconProps} />
    </Button>
  );
}
