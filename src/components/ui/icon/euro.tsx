import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function EuroIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M18.5 6.25a6.6 6.6 0 0 0-4.25-1.75C10.25 4.5 8 7.85 8 12s2.25 7.5 6.25 7.5a6.6 6.6 0 0 0 4.25-1.75M5.5 10.25h10m-10 3.5h8.75" />
    </DecorativeIcon>
  );
}
