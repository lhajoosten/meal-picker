import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function UserPlusIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <circle cx="9.25" cy="8.25" r="4" />
      <path d="M3.75 20v-1.5a5 5 0 0 1 5-5h1.5a5 5 0 0 1 5 5V20m2.25-11v6m-3-3h6" />
    </DecorativeIcon>
  );
}
