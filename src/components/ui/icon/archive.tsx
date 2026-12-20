import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArchiveIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="3.75" y="4.5" width="16.5" height="4.5" rx="1.5" />
      <path d="M5.5 9v8.5a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V9m-8.75 4h4.5" />
    </DecorativeIcon>
  );
}
