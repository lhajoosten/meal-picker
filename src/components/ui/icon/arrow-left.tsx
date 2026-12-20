import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowLeftIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M19.5 12H4.75M11 5.75 4.75 12 11 18.25" />
    </DecorativeIcon>
  );
}
