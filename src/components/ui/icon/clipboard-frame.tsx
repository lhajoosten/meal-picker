import type { ReactNode } from "react";
import { DecorativeIcon, type IconProps } from "./decorative-icon";

interface ClipboardFrameProps extends IconProps {
  children: ReactNode;
}

export function ClipboardFrame({ children, ...props }: ClipboardFrameProps) {
  return (
    <DecorativeIcon {...props}>
      <path d="M8.5 5.75H6.25A2.25 2.25 0 0 0 4 8v10a2.25 2.25 0 0 0 2.25 2.25h11.5A2.25 2.25 0 0 0 20 18V8a2.25 2.25 0 0 0-2.25-2.25H15.5" />
      <rect x="8.5" y="3.5" width="7" height="4.5" rx="2" />
      {children}
    </DecorativeIcon>
  );
}
