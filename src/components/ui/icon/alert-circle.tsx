import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function AlertCircleIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.75v5" />
      <circle cx="12" cy="16.25" r="1" fill={props.stroke ?? "currentColor"} stroke="none" />
    </DecorativeIcon>
  );
}
