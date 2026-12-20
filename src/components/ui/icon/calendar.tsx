import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CalendarIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4 8h16 M7 4v4 M17 4v4 M4 6h16v14H4z M8 12h2 M14 12h2 M8 16h2" />
    </DecorativeIcon>
  );
}
