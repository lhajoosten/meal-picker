import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function SnowflakeIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 3.75v16.5M4.85 7.875l14.3 8.25m0-8.25-14.3 8.25M9.5 5.25 12 7.75l2.5-2.5m-5 13.5 2.5-2.5 2.5 2.5M4.75 11l3.4-.9-.9-3.4m12 6.3-3.4.9.9 3.4m0-10.6-.9 3.4 3.4.9m-12 6.3.9-3.4-3.4-.9" />
    </DecorativeIcon>
  );
}
