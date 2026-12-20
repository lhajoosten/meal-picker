import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function HelpIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.25 9a2.75 2.75 0 1 1 5.5 0c0 1.4-1.2 2.2-2.2 2.85-.4.25-.55.65-.55 1.15" />
      <circle cx="12" cy="16.25" r="1" fill={props.stroke ?? "currentColor"} stroke="none" />
    </DecorativeIcon>
  );
}
