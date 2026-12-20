import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ListIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M8.5 6h11M8.5 12h11M8.5 18h11" />
      <g fill={props.stroke ?? "currentColor"} stroke="none">
        <circle cx="4.75" cy="6" r="1.25" />
        <circle cx="4.75" cy="12" r="1.25" />
        <circle cx="4.75" cy="18" r="1.25" />
      </g>
    </DecorativeIcon>
  );
}
