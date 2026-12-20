import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function HomeIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="m3.75 10 7.1-6.15a1.75 1.75 0 0 1 2.3 0L20.25 10v8.25A2.25 2.25 0 0 1 18 20.5h-3.5v-6a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v6H6a2.25 2.25 0 0 1-2.25-2.25V10Z" />
    </DecorativeIcon>
  );
}
