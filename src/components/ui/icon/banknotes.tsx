import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function BanknotesIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <rect x="3.75" y="6.5" width="16.5" height="11" rx="2" />
      <circle cx="12" cy="12" r="2.4" />
      <path d="M6.5 10v4m11-4v4" />
    </DecorativeIcon>
  );
}
