import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CloseCircleIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.75 8.75 6.5 6.5m0-6.5-6.5 6.5" />
    </DecorativeIcon>
  );
}
