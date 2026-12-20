import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function RedoIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M19.5 10H9.25a4.75 4.75 0 0 0 0 9.5H12m3-14 4.5 4.5-4.5 4.5" />
    </DecorativeIcon>
  );
}
