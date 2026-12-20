import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CheckIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m5.25 12.25 4.5 4.5 9-9.75" />
    </DecorativeIcon>
  );
}
