import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function RefreshIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M19.5 10.5a7.75 7.75 0 0 0-13.2-4.2L4.5 8.1m0-4.35V8.1h4.35M4.5 13.5a7.75 7.75 0 0 0 13.2 4.2l1.8-1.8m0 4.35V15.9h-4.35" />
    </DecorativeIcon>
  );
}
