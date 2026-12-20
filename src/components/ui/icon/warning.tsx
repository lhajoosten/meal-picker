import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function WarningIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M10.5 4.25a1.75 1.75 0 0 1 3 0l7 12.5a1.75 1.75 0 0 1-1.5 2.6H5a1.75 1.75 0 0 1-1.5-2.6l7-12.5Z" />
      <path d="M12 9v4" />
      <circle cx="12" cy="16" r="1" fill={props.stroke ?? "currentColor"} stroke="none" />
    </DecorativeIcon>
  );
}
