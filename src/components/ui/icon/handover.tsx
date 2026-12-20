import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function HandoverIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M3.75 14.5h3l3-3h4a1.5 1.5 0 0 1 0 3h-2.25M3.75 19h3.5l4.75.75 7-5.25a1.6 1.6 0 0 0-2-2.5l-2.5 1.75M11 4.5h7v6h-7V4.5Zm3.5 0V7" />
    </DecorativeIcon>
  );
}
