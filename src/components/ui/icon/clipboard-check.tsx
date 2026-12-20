import { ClipboardFrame } from "./clipboard-frame";
import type { IconProps } from "./decorative-icon";

export function ClipboardCheckIcon(props: IconProps) {
  return (
    <ClipboardFrame {...props}>
      <path d="m8.5 14 2.5 2.5 4.5-5" />
    </ClipboardFrame>
  );
}
