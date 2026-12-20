import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function FishIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M20.25 12c-2.25-3.15-4.9-4.75-7.5-4.75-2.3 0-4.2 1.15-5.75 3L3.75 7v10L7 13.75c1.55 1.85 3.45 3 5.75 3 2.6 0 5.25-1.6 7.5-4.75Z" />
      <circle cx="16" cy="11.25" r=".95" fill={props.stroke ?? "currentColor"} stroke="none" />
    </DecorativeIcon>
  );
}
