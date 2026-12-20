import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function PackageIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m12 3.5 8 4.25v8.5l-8 4.25-8-4.25v-8.5L12 3.5Z" />
      <path d="m4 7.75 8 4.5 8-4.5M12 12.25v8.25M8 5.65l8 4.45" />
    </DecorativeIcon>
  );
}
