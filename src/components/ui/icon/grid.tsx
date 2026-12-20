import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function GridIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="4" y="4" width="6.25" height="6.25" rx="1.5" />
      <rect x="13.75" y="4" width="6.25" height="6.25" rx="1.5" />
      <rect x="4" y="13.75" width="6.25" height="6.25" rx="1.5" />
      <rect x="13.75" y="13.75" width="6.25" height="6.25" rx="1.5" />
    </DecorativeIcon>
  );
}
