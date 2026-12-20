import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ShoppingBagIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M5.5 8.5h13l1.5 10A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5l1.5-10Z" />
      <path d="M9 10V6.75a3 3 0 0 1 6 0V10" />
    </DecorativeIcon>
  );
}
