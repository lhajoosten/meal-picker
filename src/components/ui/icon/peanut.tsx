import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function PeanutIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M11.5 7.75c.7-3.25 3.2-4.65 5.65-3.45 3.35 1.65 3.15 5.25.65 7.35-1.05.9-1.55 1.9-1.7 3.25-.4 3.85-3.75 6.35-7.05 4.75-3.1-1.5-3.55-5.2-1.3-7.8 1-1.2 3.35-2.2 3.75-4.1Z" />
      <path d="m13.25 7.75 2.5 2.5m-6 3.5 2.5 2.5" />
    </DecorativeIcon>
  );
}
