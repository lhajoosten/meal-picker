import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function DownloadIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 3.75v11.5M7.5 10.75l4.5 4.5 4.5-4.5M4.5 15.75v2.5A2.25 2.25 0 0 0 6.75 20.5h10.5a2.25 2.25 0 0 0 2.25-2.25v-2.5" />
    </DecorativeIcon>
  );
}
