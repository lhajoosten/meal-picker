import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function PlusIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 5v14 M5 12h14" />
    </DecorativeIcon>
  );
}
