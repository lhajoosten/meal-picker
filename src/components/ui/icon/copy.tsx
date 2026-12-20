import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CopyIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="8" y="8" width="12" height="12" rx="2.5" />
      <path d="M16 8V6.25A2.25 2.25 0 0 0 13.75 4h-7.5A2.25 2.25 0 0 0 4 6.25v7.5A2.25 2.25 0 0 0 6.25 16H8" />
    </DecorativeIcon>
  );
}
