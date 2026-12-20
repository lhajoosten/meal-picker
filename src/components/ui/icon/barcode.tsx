import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function BarcodeIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M7 6v12m3-12v12m4-12v12m3-12v12M3.75 8V4.5h3.5m9.5 0h3.5V8m0 8v3.5h-3.5m-9.5 0h-3.5V16" />
    </DecorativeIcon>
  );
}
