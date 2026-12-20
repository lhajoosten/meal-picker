import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function InfoIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11.25v4.5" />
      <circle cx="12" cy="7.75" r="1" fill={props.stroke ?? "currentColor"} stroke="none" />
    </DecorativeIcon>
  );
}
