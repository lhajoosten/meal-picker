import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function ShieldCheckIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 3.5 19.5 6v5.25c0 4.5-3.1 7.25-7.5 9.25-4.4-2-7.5-4.75-7.5-9.25V6L12 3.5Z" />
      <path d="m8.5 12 2.5 2.5 4.75-5" />
    </DecorativeIcon>
  );
}
