import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MenuIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15" />
    </DecorativeIcon>
  );
}
