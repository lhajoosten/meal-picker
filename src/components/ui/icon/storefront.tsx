import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function StorefrontIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5 10.75v9h14v-9M4.25 10.75h15.5a.75.75 0 0 0 .7-1L18.6 4.5H5.4L3.55 9.75a.75.75 0 0 0 .7 1ZM8.25 10.75 9.5 4.5m6.25 6.25L14.5 4.5M10 19.75v-5h4v5" />
    </DecorativeIcon>
  );
}
