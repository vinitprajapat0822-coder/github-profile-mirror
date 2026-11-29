import type { ReactNode } from "react";

export function Tooltip({ content, children }: { content: string; children: ReactNode }) {
  return (
    <span className="inline-flex" title={content} aria-label={content}>
      {children}
    </span>
  );
}
