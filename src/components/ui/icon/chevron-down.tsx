import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ChevronDownIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M6 9.5 12 15l6-5.5" />
    </DecorativeIcon>
  );
}
