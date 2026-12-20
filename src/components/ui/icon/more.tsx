import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MoreIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <g fill={props.stroke ?? "currentColor"} stroke="none">
        <circle cx="5.75" cy="12" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
        <circle cx="18.25" cy="12" r="1.5" />
      </g>
    </DecorativeIcon>
  );
}
