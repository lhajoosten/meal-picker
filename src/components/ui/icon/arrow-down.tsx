import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowDownIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 4v16 M12 20l-6-6 M12 20l6-6" />
    </DecorativeIcon>
  );
}
