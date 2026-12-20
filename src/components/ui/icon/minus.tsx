import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MinusIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5.5 12h13" />
    </DecorativeIcon>
  );
}
