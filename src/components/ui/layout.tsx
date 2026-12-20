import type { ComponentProps } from "react";
import { classes } from "./classes";

export interface GridProps extends ComponentProps<"div"> {
  /** Maximum number of columns on a wide container. */
  columns?: 1 | 2 | 3 | 4;
  gap?: "sm" | "md" | "lg";
}

/** A responsive layout grid, with ordinary document semantics. */
export function Grid({ columns = 2, gap = "md", className, ...props }: GridProps) {
  return (
    <div
      {...props}
      className={classes("mp-grid", `mp-grid-${columns}`, `mp-grid-gap-${gap}`, className)}
    />
  );
}
