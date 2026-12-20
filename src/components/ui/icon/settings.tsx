import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SettingsIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m10.25 3.5-.6 2.2-1.7.95-2.2-.6L4.05 9l1.6 1.6v2.8L4.05 15l1.7 2.95 2.2-.6 1.7.95.6 2.2h3.5l.6-2.2 1.7-.95 2.2.6 1.7-2.95-1.6-1.6v-2.8l1.6-1.6-1.7-2.95-2.2.6-1.7-.95-.6-2.2h-3.5Z" />
      <circle cx="12" cy="12" r="3" />
    </DecorativeIcon>
  );
}
