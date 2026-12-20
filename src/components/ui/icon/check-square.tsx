import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CheckSquareIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="4" y="4" width="16" height="16" rx="2.75" />
      <path d="m8 12.25 2.5 2.5 5.5-5.75" />
    </DecorativeIcon>
  );
}
