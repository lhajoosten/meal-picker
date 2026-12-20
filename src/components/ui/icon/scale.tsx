import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ScaleIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="4.25" y="4.25" width="15.5" height="3.5" rx="1.5" />
      <path d="M6.75 7.75 4.5 17.75A1.75 1.75 0 0 0 6.25 20h11.5a1.75 1.75 0 0 0 1.75-2.25l-2.25-10" />
      <circle cx="12" cy="13.5" r="3" />
      <path d="m12 13.5 1-1" />
    </DecorativeIcon>
  );
}
