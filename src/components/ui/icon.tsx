import type { SVGProps } from "react";
import { classes } from "./classes";

// Drawn on a common 24-unit canvas with rounded, open strokes.
const paths = {
  "arrow-left": "M20 12H4 M4 12l7-7 M4 12l7 7",
  "arrow-right": "M4 12h16 M20 12l-7-7 M20 12l-7 7",
  "arrow-up": "M12 20V4 M12 4l-6 6 M12 4l6 6",
  "arrow-down": "M12 4v16 M12 20l-6-6 M12 20l6-6",
  "chevron-down": "M6 9.5 12 15l6-5.5",
  "chevron-right": "m9.5 6 5.5 6-5.5 6",
  check: "M5.5 12.5 10 17l8.5-10",
  close: "m6.5 6.5 11 11m0-11-11 11",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  search: "M15.8 15.8 20 20 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  edit: "m5 15 10-10 4 4L9 19l-4 1 0-5ZM13.5 6.5l4 4",
  trash: "M5 7h14 M8 7l.7 12h6.6L16 7 M10 7V4h4v3 M11 10v6 M13 10v6",
  more: "M4.5 12h1m6 0h1m6 0h1",
  sort: "M8 5v14 M5 8l3-3 3 3 M16 19V5 M13 16l3 3 3-3",
  meal: "M5 13h14 M6 13a6 6 0 0 1 12 0 M12 7V5 M4 17h16",
  calendar: "M4 8h16 M7 4v4 M17 4v4 M4 6h16v14H4z M8 12h2 M14 12h2 M8 16h2",
  filter: "M4 6h16l-6 7v5l-4 2v-7L4 6Z",
} as const;

export type IconName = keyof typeof paths;
export type IconProps = Pick<SVGProps<SVGSVGElement>, "className"> & { name: IconName };

/** Decorative by default; give the surrounding interactive control an accessible name. */
export function Icon({ name, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={classes("mp-icon", className)}
    >
      <path d={paths[name]} />
    </svg>
  );
}
