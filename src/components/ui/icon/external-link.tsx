import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ExternalLinkIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M13.5 4.5H19.5v6M19.5 4.5 10 14" />
      <path d="M10 5.5H6.75A2.25 2.25 0 0 0 4.5 7.75v9.5a2.25 2.25 0 0 0 2.25 2.25h9.5a2.25 2.25 0 0 0 2.25-2.25V14" />
    </DecorativeIcon>
  );
}
