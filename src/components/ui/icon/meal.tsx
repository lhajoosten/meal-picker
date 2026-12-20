import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function MealIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5 13h14 M6 13a6 6 0 0 1 12 0 M12 7V5 M4 17h16" />
    </DecorativeIcon>
  );
}
