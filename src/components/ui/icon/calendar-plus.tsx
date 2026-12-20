import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CalendarPlusIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="4" y="5.75" width="16" height="14.75" rx="2.75" />
      <path d="M8 3.5v4.75M16 3.5v4.75M4 10.25h16M12 12.75v5.5m-2.75-2.75h5.5" />
    </DecorativeIcon>
  );
}
