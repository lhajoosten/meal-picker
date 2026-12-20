import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function UploadIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 15.25V3.75m-4.5 4.5L12 3.75l4.5 4.5M4.5 15.75v2.5A2.25 2.25 0 0 0 6.75 20.5h10.5a2.25 2.25 0 0 0 2.25-2.25v-2.5" />
    </DecorativeIcon>
  );
}
