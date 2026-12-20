import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function UndoIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.5 10h10.25a4.75 4.75 0 0 1 0 9.5H12M9 5.5 4.5 10 9 14.5" />
    </DecorativeIcon>
  );
}
