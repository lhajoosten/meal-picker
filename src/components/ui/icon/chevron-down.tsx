import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ChevronDownIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m6.5 9.25 5.5 5.5 5.5-5.5" />
    </DecorativeIcon>
  );
}
