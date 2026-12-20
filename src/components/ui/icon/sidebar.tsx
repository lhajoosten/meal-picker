import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SidebarIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.75" />
      <path d="M9.5 4.5v15M6.5 8v.01M6.5 11.5v.01" />
    </DecorativeIcon>
  );
}
