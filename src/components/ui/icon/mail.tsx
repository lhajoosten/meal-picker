import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MailIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.75" />
      <path d="m4 7 6.65 5.25a2.2 2.2 0 0 0 2.7 0L20 7" />
    </DecorativeIcon>
  );
}
