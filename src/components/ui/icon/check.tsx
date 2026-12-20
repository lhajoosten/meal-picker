import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CheckIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5.5 12.5 10 17l8.5-10" />
    </DecorativeIcon>
  );
}
