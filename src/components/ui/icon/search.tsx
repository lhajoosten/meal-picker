import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SearchIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M15.8 15.8 20 20 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
    </DecorativeIcon>
  );
}
