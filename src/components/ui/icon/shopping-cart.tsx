import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ShoppingCartIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M3.25 4.25H5l2.2 10.1A1.75 1.75 0 0 0 8.9 15.75h8.4a1.75 1.75 0 0 0 1.7-1.4l1.4-6.1H6" />
      <circle cx="9" cy="19" r="1.4" />
      <circle cx="17.75" cy="19" r="1.4" />
    </DecorativeIcon>
  );
}
