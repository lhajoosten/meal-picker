import { DecorativeIcon, type IconProps } from "./decorative-icon";

export function RecipeBookIcon(props: IconProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M12 6c-2-1.6-4.75-2.15-8-1.25v13c3.25-.9 6-.35 8 1.25 2-1.6 4.75-2.15 8-1.25v-13c-3.25-.9-6-.35-8 1.25Zm0 0v13" />
      <path d="M6.75 9.75h2.5m-2.5 3.5h2.5m5.5-3.5h2.5m-2.5 3.5h2.5" />
    </DecorativeIcon>
  );
}
