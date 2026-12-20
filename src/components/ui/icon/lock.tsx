import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function LockIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="5.5" y="10.25" width="13" height="10" rx="2.25" />
      <path d="M8.25 10.25V7.5a3.75 3.75 0 1 1 7.5 0v2.75M12 14v2.5" />
    </DecorativeIcon>
  );
}
