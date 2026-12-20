import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CreditCardIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.75" />
      <path d="M3.5 9.5h17M6.5 14.75h4m2.5 0h1.5" />
    </DecorativeIcon>
  );
}
