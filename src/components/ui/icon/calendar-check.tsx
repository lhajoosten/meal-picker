import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CalendarCheckIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="4" y="5.75" width="16" height="14.75" rx="2.75" />
      <path d="M8 3.5v4.75M16 3.5v4.75M4 10.25h16m-11 5.1 2 2 4-4.25" />
    </DecorativeIcon>
  );
}
