import type { ReactNode } from "react";
export function SectionHeading({ eyebrow, title, children, as: H = "h2", className = "" }: { eyebrow?: string; title: string; children?: ReactNode; as?: "h1" | "h2" | "h3"; className?: string }) {
  return (
    <div className={className}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <H>{title}</H>
      {children && <div className="lead mt-5 max-w-2xl text-charcoal/85">{children}</div>}
    </div>
  );
}
