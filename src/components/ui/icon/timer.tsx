import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function TimerIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M9.5 3.75h5M12 3.75V6m5.75 2.15 1.5-1.5" />
      <circle cx="12" cy="13.25" r="7" />
      <path d="M12 9.25v4l2.25 1.5" />
    </DecorativeIcon>
  );
}
