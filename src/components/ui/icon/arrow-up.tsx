import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ArrowUpIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 20V4 M12 4l-6 6 M12 4l6 6" />
    </DecorativeIcon>
  );
}
