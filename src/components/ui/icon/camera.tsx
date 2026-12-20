import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CameraIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M7.5 6.75 9 4.5h6l1.5 2.25H18a2.25 2.25 0 0 1 2.25 2.25v8.25A2.25 2.25 0 0 1 18 19.5H6a2.25 2.25 0 0 1-2.25-2.25V9A2.25 2.25 0 0 1 6 6.75h1.5Z" />
      <circle cx="12" cy="13" r="3.25" />
    </DecorativeIcon>
  );
}
