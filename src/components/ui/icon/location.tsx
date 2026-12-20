import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function LocationIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M19 10.5c0 4.35-7 10-7 10s-7-5.65-7-10a7 7 0 0 1 14 0Z" />
      <circle cx="12" cy="10.5" r="2.5" />
    </DecorativeIcon>
  );
}
