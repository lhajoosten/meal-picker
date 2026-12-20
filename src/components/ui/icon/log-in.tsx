import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function LogInIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M13.5 4.5h4A2.5 2.5 0 0 1 20 7v10a2.5 2.5 0 0 1-2.5 2.5h-4M4 12h11m-4.5-4.5L15 12l-4.5 4.5" />
    </DecorativeIcon>
  );
}
