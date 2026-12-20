import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function BlockedIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m6 6 12 12" />
    </DecorativeIcon>
  );
}
