import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components/Button";
import type { Ref } from "react";
import { classes, styledClass } from "./classes";
import type { IconComponent, IconProps } from "./icon";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends AriaButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={styledClass(
        classes("react-aria-Button", `mp-button-${variant}`, `mp-button-${size}`),
        className,
      )}
    />
  );
}

export interface IconButtonProps extends Omit<ButtonProps, "children" | "aria-label"> {
  icon: IconComponent;
  iconProps?: IconProps;
  "aria-label": string;
}

export function IconButton({
  icon: Icon,
  iconProps,
  className,
  variant = "quiet",
  ...props
}: IconButtonProps) {
  return (
    <Button {...props} variant={variant} className={styledClass("mp-icon-button", className)}>
      <Icon {...iconProps} />
    </Button>
  );
}
