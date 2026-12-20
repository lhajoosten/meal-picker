import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function PhoneIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M7.25 3.75 10 7.5a1.75 1.75 0 0 1-.25 2.2l-1.2 1.2a13.5 13.5 0 0 0 4.6 4.6l1.2-1.2a1.75 1.75 0 0 1 2.2-.25l3.7 2.8c.65.5.85 1.5.35 2.25l-.65.9c-.45.6-1.2.9-1.95.8C10.3 19.95 4.05 13.7 3.25 6.2c-.1-.75.2-1.5.8-1.95l.95-.7a1.7 1.7 0 0 1 2.25.2Z" />
    </DecorativeIcon>
  );
}
