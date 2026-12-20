import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function EditIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m5 15 10-10 4 4L9 19l-4 1 0-5ZM13.5 6.5l4 4" />
    </DecorativeIcon>
  );
}
