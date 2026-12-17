import type { Value } from "../../data/types";
// A ruled two-column list: term on the left, statement on the right. Replaces equal-card grids.
export function Ledger({ items, dark = false, grid = false }: { items: Value[]; dark?: boolean; grid?: boolean }) {
  if (grid) {
    // Same ruled language as a two by two: used where a second list would repeat the first.
    return (
      <dl className={`grid border-t md:grid-cols-2 ${dark ? "border-mint/40" : "border-silver"}`}>
        {items.map((v, i) => (
          <div key={v.title} className={`border-b py-8 md:py-10 ${i % 2 === 0 ? "md:pr-10" : "md:border-l md:pl-10"} ${dark ? "border-mint/40" : "border-silver"}`}>
            <dt className={`font-display text-3xl md:text-4xl ${dark ? "text-white" : "text-emerald"}`}>{v.title}</dt>
            <dd className={`lead mt-3 max-w-md ${dark ? "text-white/90" : "text-charcoal/85"}`}>{v.body}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <dl className={`border-t ${dark ? "border-mint/40" : "border-silver"}`}>
      {items.map((v) => (
        <div key={v.title} className={`grid gap-3 border-b py-7 md:grid-cols-12 md:gap-8 md:py-9 ${dark ? "border-mint/40" : "border-silver"}`}>
          <dt className={`font-display text-3xl md:col-span-5 md:text-4xl ${dark ? "text-white" : "text-emerald"}`}>{v.title}</dt>
          <dd className={`lead md:col-span-6 md:col-start-7 ${dark ? "text-white/90" : "text-charcoal/85"}`}>{v.body}</dd>
        </div>
      ))}
    </dl>
  );
}
