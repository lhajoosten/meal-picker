import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function LeafIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M19.75 4.25c-6.3-.45-11.3 1.45-12.9 5.6-1.35 3.5.05 7.1 3.65 8.2 4.55 1.4 9.15-2.35 9.25-13.8ZM4.25 19.75 14 10.5" />
    </DecorativeIcon>
  );
}
