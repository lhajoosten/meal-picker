import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function PlusIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </DecorativeIcon>
  );
}
