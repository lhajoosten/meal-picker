import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SortIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M8 5v14 M5 8l3-3 3 3 M16 19V5 M13 16l3 3 3-3" />
    </DecorativeIcon>
  );
}
