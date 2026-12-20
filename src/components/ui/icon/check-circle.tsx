import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CheckCircleIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8 12 2.75 2.75 5.25-5.5" />
    </DecorativeIcon>
  );
}
