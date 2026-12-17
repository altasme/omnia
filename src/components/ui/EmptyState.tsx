import type { ReactNode } from "react";
import { MolecularMotif } from "./MolecularMotif";
// PH-03 and filtered-empty states.
export function EmptyState({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-brand bg-pale-green px-6 py-16 text-center md:py-24">
      <MolecularMotif className="pointer-events-none absolute -right-10 -top-6 h-64 w-72 opacity-60" variant={2} />
      <MolecularMotif className="pointer-events-none absolute -bottom-10 -left-12 hidden h-60 w-72 opacity-50 md:block" />
      <div className="relative mx-auto max-w-xl">
        <h3 className="text-3xl md:text-4xl">{title}</h3>
        {body && <p className="mt-4 text-charcoal/80">{body}</p>}
        {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
      </div>
    </div>
  );
}
