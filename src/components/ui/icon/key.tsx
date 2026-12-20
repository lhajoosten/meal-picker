import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function KeyIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="8.25" cy="9" r="4.5" />
      <path d="m11.6 12 7.9 7.9m-3.75-3.75 2.5-2.5m-4.75.25 2.5-2.5" />
    </DecorativeIcon>
  );
}
