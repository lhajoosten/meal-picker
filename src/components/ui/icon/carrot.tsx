import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function CarrotIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M13.25 6.75c2.2-1.2 4.45.95 3.4 3.15-1.45 3.05-7.6 8.4-11.65 10.25-1.05.5-1.55-.05-1.05-1.1 1.9-4.05 6.2-10.65 9.3-12.3Z" />
      <path d="m16.1 7.4 2.7-3.65m-1.55 5.3L20.5 7.5m-8.2 2.75 2.25 2.25M8.75 13.75l2 2" />
    </DecorativeIcon>
  );
}
