import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function UsersIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3.5 19.75v-1.5a4.75 4.75 0 0 1 4.75-4.75h1.5a4.75 4.75 0 0 1 4.75 4.75v1.5M15.5 4.75a3.5 3.5 0 0 1 0 6.5m1.25 2.5a4.5 4.5 0 0 1 3.75 4.5v1.5" />
    </DecorativeIcon>
  );
}
