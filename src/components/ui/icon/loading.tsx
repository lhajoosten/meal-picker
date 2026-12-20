import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function LoadingIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 3.75a8.25 8.25 0 1 1-8.25 8.25" />
    </DecorativeIcon>
  );
}
