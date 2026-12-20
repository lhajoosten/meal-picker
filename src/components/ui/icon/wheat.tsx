import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function WheatIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 20.25V7.5M12 7.5c-2.25-1.25-2.4-3.1 0-4.25 2.4 1.15 2.25 3 0 4.25Z" />
      <path d="M12 11c-2.75.1-4.75-1.5-4.75-4.25C9.85 6.85 12.1 8.35 12 11Zm0 0c2.75.1 4.75-1.5 4.75-4.25C14.15 6.85 11.9 8.35 12 11Zm0 5c-2.75.1-4.75-1.5-4.75-4.25C9.85 11.85 12.1 13.35 12 16Zm0 0c2.75.1 4.75-1.5 4.75-4.25C14.15 11.85 11.9 13.35 12 16Z" />
    </DecorativeIcon>
  );
}
