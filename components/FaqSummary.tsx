import type { ReactNode } from "react";

export function FaqSummary({ children }: { children: ReactNode }) {
  return (
    <summary className="faqSummary">
      <span>{children}</span>
      <span className="faqIndicator" aria-hidden="true" />
    </summary>
  );
}
