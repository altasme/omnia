import type { ReactNode } from "react";
// PH-03 and filtered-empty states: plain, typographic, with the next action.
export function EmptyState({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="border-y border-silver py-14 md:py-20">
      <h3 className="max-w-xl font-display text-3xl text-emerald md:text-5xl">{title}</h3>
      {body && <p className="lead mt-4 max-w-xl text-charcoal/85">{body}</p>}
      {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
