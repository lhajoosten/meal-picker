import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SortIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M8 5v14M4.5 8.5 8 5l3.5 3.5M16 19V5m-3.5 10.5L16 19l3.5-3.5" />
    </DecorativeIcon>
  );
}
