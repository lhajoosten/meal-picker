import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function EggIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 3.5c3.65 0 7 6.65 7 10.25a7 7 0 1 1-14 0C5 10.15 8.35 3.5 12 3.5Z" />
      <path d="M8.25 14.75a3.75 3.75 0 0 0 2.5 3" />
    </DecorativeIcon>
  );
}
