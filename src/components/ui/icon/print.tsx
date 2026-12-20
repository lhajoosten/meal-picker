import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function PrintIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M7 8.5V4.25h10V8.5M7 16h-1.5A2.25 2.25 0 0 1 3.25 13.75v-3A2.25 2.25 0 0 1 5.5 8.5h13a2.25 2.25 0 0 1 2.25 2.25v3A2.25 2.25 0 0 1 18.5 16H17" />
      <path d="M7 13h10v7H7zM17.5 11.25h.01" />
    </DecorativeIcon>
  );
}
