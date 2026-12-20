import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowUpIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 19.5V4.75M5.75 11 12 4.75 18.25 11" />
    </DecorativeIcon>
  );
}
