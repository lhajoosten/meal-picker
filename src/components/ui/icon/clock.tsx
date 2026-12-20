import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ClockIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </DecorativeIcon>
  );
}
