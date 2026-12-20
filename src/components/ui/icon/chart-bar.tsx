import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ChartBarIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4 4.75v13a2 2 0 0 0 2 2h14M8 16v-4m5 4V8m5 8V5" />
    </DecorativeIcon>
  );
}
