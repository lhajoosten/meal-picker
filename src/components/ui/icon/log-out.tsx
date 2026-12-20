import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function LogOutIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M10.5 4.5h-4A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5h4M9 12h11m-4.5-4.5L20 12l-4.5 4.5" />
    </DecorativeIcon>
  );
}
