import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SaveIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M6.25 3.75h10l4 4v10a2.5 2.5 0 0 1-2.5 2.5H6.25a2.5 2.5 0 0 1-2.5-2.5V6.25a2.5 2.5 0 0 1 2.5-2.5Z" />
      <path d="M8.25 3.75V9h7V3.75M7.75 20.25v-6.5h8.5v6.5" />
    </DecorativeIcon>
  );
}
