import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function BasketIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M3.75 10h16.5l-1.6 7.25a2.25 2.25 0 0 1-2.2 1.75h-8.9a2.25 2.25 0 0 1-2.2-1.75L3.75 10ZM4 10h16M8 10l3-6m5 6-3-6m-3.25 9.5v2.5m4.5-2.5v2.5" />
    </DecorativeIcon>
  );
}
