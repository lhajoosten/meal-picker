import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SearchIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="m15.17 15.17 4.33 4.33" />
    </DecorativeIcon>
  );
}
