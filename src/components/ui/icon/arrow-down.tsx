import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowDownIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 4.5v14.75M5.75 13l6.25 6.25L18.25 13" />
    </DecorativeIcon>
  );
}
