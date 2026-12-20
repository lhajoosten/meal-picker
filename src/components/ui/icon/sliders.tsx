import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SlidersIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10" />
      <circle cx="12" cy="6" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="8" cy="18" r="2" />
    </DecorativeIcon>
  );
}
