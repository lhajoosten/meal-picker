import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function DropletIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 3.5c2.25 3.7 6.25 7.5 6.25 11a6.25 6.25 0 0 1-12.5 0C5.75 11 9.75 7.2 12 3.5Z" />
      <path d="M9 14.75a3 3 0 0 0 2 2.75" />
    </DecorativeIcon>
  );
}
