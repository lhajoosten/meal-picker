import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function FilterIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4 6h16l-6 7v5l-4 2v-7L4 6Z" />
    </DecorativeIcon>
  );
}
