import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function TrashIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5 7h14 M8 7l.7 12h6.6L16 7 M10 7V4h4v3 M11 10v6 M13 10v6" />
    </DecorativeIcon>
  );
}
