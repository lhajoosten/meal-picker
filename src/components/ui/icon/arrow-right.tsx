import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowRightIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4 12h16 M20 12l-7-7 M20 12l-7 7" />
    </DecorativeIcon>
  );
}
