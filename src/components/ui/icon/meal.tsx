import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MealIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M3.75 12h16.5v.5c0 3.7-2.6 6.9-6.2 7.5h-4.1c-3.6-.6-6.2-3.8-6.2-7.5V12Z" />
      <path d="M8.25 8.75c-2-2 2-3 0-5M15.75 8.75c-2-2 2-3 0-5" />
    </DecorativeIcon>
  );
}
