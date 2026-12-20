import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function EyeIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M3 12c2.35-4.2 5.4-6.25 9-6.25s6.65 2.05 9 6.25c-2.35 4.2-5.4 6.25-9 6.25S5.35 16.2 3 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </DecorativeIcon>
  );
}
