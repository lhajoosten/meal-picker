import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function BellIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M6.25 10a5.75 5.75 0 1 1 11.5 0v2.5c0 1.9.9 3.25 1.75 4.25h-15c.85-1 1.75-2.35 1.75-4.25V10Z" />
      <path d="M9.5 19.25a2.75 2.75 0 0 0 5 0M12 3v1.25" />
    </DecorativeIcon>
  );
}
