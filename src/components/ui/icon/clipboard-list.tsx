import { ClipboardFrame } from "./clipboard-frame";
import type { IconProps } from "./decorative-icon";

export function ClipboardListIcon(props: IconProps) {
  return (
    <ClipboardFrame {...props}>
      <path d="M10.25 12h5.25m-5.25 4h5.25" />
      <g fill={props.stroke ?? "currentColor"} stroke="none">
        <circle cx="7.75" cy="12" r=".95" />
        <circle cx="7.75" cy="16" r=".95" />
      </g>
    </ClipboardFrame>
  );
}
