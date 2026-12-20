import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function TrashIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.5 6.75h15M9 6.75v-1.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5v1.5" />
      <path d="m6.5 6.75.85 11.65a2 2 0 0 0 2 1.85h5.3a2 2 0 0 0 2-1.85l.85-11.65M10 10.75v5.5M14 10.75v5.5" />
    </DecorativeIcon>
  );
}
