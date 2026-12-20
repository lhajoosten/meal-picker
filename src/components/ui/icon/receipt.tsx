import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ReceiptIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M6 4h12v16l-3-2-3 2-3-2-3 2V4Z" />
      <path d="M9 8h6m-6 3.5h6M9 15h3" />
    </DecorativeIcon>
  );
}
