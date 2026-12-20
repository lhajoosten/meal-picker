import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function EditIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m5.25 14.75 10.55-10.55a1.7 1.7 0 0 1 2.4 0l1.6 1.6a1.7 1.7 0 0 1 0 2.4L9.25 18.75l-4.75.75.75-4.75Z" />
      <path d="m13.95 6.05 4 4" />
    </DecorativeIcon>
  );
}
