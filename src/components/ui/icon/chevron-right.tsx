import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ChevronRightIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m9.5 6 5.5 6-5.5 6" />
    </DecorativeIcon>
  );
}
