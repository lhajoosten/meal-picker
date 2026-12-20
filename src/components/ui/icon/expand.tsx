import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ExpandIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M9 4.5H4.5V9M15 4.5h4.5V9m0 6v4.5H15m-6 0H4.5V15M4.75 4.75 9.5 9.5m9.75-4.75L14.5 9.5m4.75 9.75L14.5 14.5m-9.75 4.75 4.75-4.75" />
    </DecorativeIcon>
  );
}
