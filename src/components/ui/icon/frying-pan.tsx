import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function FryingPanIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M3.75 8.25h12v3.5a6 6 0 0 1-12 0v-3.5ZM15.75 10.25l4.75-2.5" />
      <path d="M7.25 11.5h5" />
    </DecorativeIcon>
  );
}
