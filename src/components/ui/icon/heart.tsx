import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function HeartIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 19.5 5.2 12.8a4.75 4.75 0 0 1 6.8-6.65 4.75 4.75 0 0 1 6.8 6.65L12 19.5Z" />
    </DecorativeIcon>
  );
}
