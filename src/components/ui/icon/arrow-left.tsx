import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowLeftIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M20 12H4 M4 12l7-7 M4 12l7 7" />
    </DecorativeIcon>
  );
}
