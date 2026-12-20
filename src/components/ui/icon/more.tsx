import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MoreIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.5 12h1m6 0h1m6 0h1" />
    </DecorativeIcon>
  );
}
