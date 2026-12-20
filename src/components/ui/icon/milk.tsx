import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MilkIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M8.75 3.75h6.5V7l2.5 3.25v8.25a1.75 1.75 0 0 1-1.75 1.75H8a1.75 1.75 0 0 1-1.75-1.75v-8.25L8.75 7V3.75ZM8.75 7h6.5M6.25 11.75h11.5" />
      <path d="M10 16h4" />
    </DecorativeIcon>
  );
}
