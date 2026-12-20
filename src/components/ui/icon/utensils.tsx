import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function UtensilsIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5 4v5a3 3 0 0 0 6 0V4M8 4v16M18.5 4c-3.25 1.25-4.75 5.5-4.75 9.5h4.75m0-9.5v16" />
    </DecorativeIcon>
  );
}
