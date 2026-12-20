import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ImageIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="3.75" y="4.5" width="16.5" height="15" rx="2.5" />
      <circle cx="8.5" cy="9" r="1.75" />
      <path d="m4 17 5.25-4.5 2.75 2.5 3.5-4 4.75 5.25" />
    </DecorativeIcon>
  );
}
