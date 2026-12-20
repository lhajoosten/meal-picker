import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CloseIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m6.5 6.5 11 11m0-11-11 11" />
    </DecorativeIcon>
  );
}
