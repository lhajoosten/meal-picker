import type { ComponentType, ReactNode, SVGProps } from "react";
import { classes } from "../classes";

export type IconProps = Omit<
  SVGProps<SVGSVGElement>,
  "children" | "dangerouslySetInnerHTML" | "aria-hidden" | "focusable" | "role" | "tabIndex"
>;

export type IconComponent = ComponentType<IconProps>;

interface DecorativeIconProps extends IconProps {
  children: ReactNode;
}

/** A common 24-unit canvas and open, round strokes. Name the surrounding control. */
export function DecorativeIcon({ children, className, ...props }: DecorativeIconProps) {
  return (
    <svg
      width="1.25rem"
      height="1.25rem"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      aria-hidden="true"
      focusable="false"
      className={classes("mp-icon", className)}
    >
      {children}
    </svg>
  );
}
