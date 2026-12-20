import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function FlameIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12.25 3.5c.6 3.55-1.75 5.25-3 6.75-.95 1.15-1.15 2.4-1.15 2.4-1.2-.75-2-2.1-2.2-3.55-1.05 1.7-1.65 3.45-1.65 5.15a7.75 7.75 0 0 0 15.5 0c0-3.9-2.6-7.5-7.5-10.75Z" />
      <path d="M10 19.5c-1.4-2.5 1-4.5 2.3-5.75.75 1.6 2.4 2.75 2.15 4.25" />
    </DecorativeIcon>
  );
}
