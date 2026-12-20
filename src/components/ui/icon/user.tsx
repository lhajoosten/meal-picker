import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function UserIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="12" cy="8.25" r="4" />
      <path d="M4.5 20v-1.5a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5V20" />
    </DecorativeIcon>
  );
}
