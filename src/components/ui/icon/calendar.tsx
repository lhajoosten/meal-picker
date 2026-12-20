import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CalendarIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="4" y="5.75" width="16" height="14.75" rx="2.75" />
      <path d="M8 3.5v4.75M16 3.5v4.75M4 10.25h16" />
      <g fill={props.stroke ?? "currentColor"} stroke="none">
        <circle cx="8.5" cy="13.75" r=".95" />
        <circle cx="12" cy="13.75" r=".95" />
        <circle cx="15.5" cy="13.75" r=".95" />
        <circle cx="8.5" cy="17" r=".95" />
        <circle cx="12" cy="17" r=".95" />
      </g>
    </DecorativeIcon>
  );
}
