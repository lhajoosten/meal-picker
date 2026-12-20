import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowRightIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.5 12h14.75M13 5.75 19.25 12 13 18.25" />
    </DecorativeIcon>
  );
}
