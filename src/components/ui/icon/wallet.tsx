import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function WalletIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M19.25 8V6.75A2.25 2.25 0 0 0 17 4.5H6.5A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5H17a2.25 2.25 0 0 0 2.25-2.25V16M4 8h15a1 1 0 0 1 1 1v7h-5a3 3 0 1 1 0-6h5" />
      <circle cx="15" cy="13" r=".85" fill={props.stroke ?? "currentColor"} stroke="none" />
    </DecorativeIcon>
  );
}
