import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function TagIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.25 4.25h7.35a1.75 1.75 0 0 1 1.25.5l6.9 6.9a1.75 1.75 0 0 1 0 2.5l-5.6 5.6a1.75 1.75 0 0 1-2.5 0l-6.9-6.9a1.75 1.75 0 0 1-.5-1.25V4.25Z" />
      <circle cx="8.25" cy="8.25" r="1.35" />
    </DecorativeIcon>
  );
}
