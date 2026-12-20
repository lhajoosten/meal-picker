import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function FilterIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M4.5 5.5h15a.75.75 0 0 1 .56 1.25L14 13.5v4.25l-4 2v-6.25L3.94 6.75A.75.75 0 0 1 4.5 5.5Z" />
    </DecorativeIcon>
  );
}
