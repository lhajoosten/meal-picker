import { Modal as AriaModal, type ModalOverlayProps } from "react-aria-components/Modal";
import {
  MenuItem as AriaMenuItem,
  type MenuItemProps as AriaMenuItemProps,
} from "react-aria-components/Menu";
import type { Ref } from "react";
import { tv, type VariantProps } from "tailwind-variants/lite";
import { styledClass } from "./classes";

const modalStyles = tv({
  base: "react-aria-Modal",
  variants: { size: { sm: "mp-modal-sm", md: "", lg: "mp-modal-lg" } },
  defaultVariants: { size: "md" },
});
export interface ModalProps extends ModalOverlayProps {
  size?: NonNullable<VariantProps<typeof modalStyles>["size"]>;
  ref?: Ref<HTMLDivElement>;
}
export function Modal({ size, className, ...props }: ModalProps) {
  return <AriaModal {...props} className={styledClass(modalStyles({ size }), className)} />;
}

const menuItemStyles = tv({
  base: "react-aria-MenuItem",
  variants: { variant: { default: "", danger: "mp-menu-item-danger" } },
  defaultVariants: { variant: "default" },
});
export interface MenuItemProps<T = object> extends AriaMenuItemProps<T> {
  variant?: NonNullable<VariantProps<typeof menuItemStyles>["variant"]>;
  ref?: Ref<HTMLDivElement>;
}
export function MenuItem<T extends object>({ variant, className, ...props }: MenuItemProps<T>) {
  return (
    <AriaMenuItem {...props} className={styledClass(menuItemStyles({ variant }), className)} />
  );
}
