// The signature element: a dispensary-style label showing what has been checked. On product pages it carries the
// real evidence record. On the home page it is an illustration of the fields, and says so.
export type LabelRow = { field: string; value: string };
export function VerificationLabel({ rows, title = "Verification record", note, className = "" }: { rows: LabelRow[]; title?: string; note?: string; className?: string }) {
  return (
    <figure className={`rounded-brand border border-emerald bg-white ${className}`}>
      <figcaption className="flex items-center justify-between gap-4 border-b border-emerald bg-emerald px-4 py-3 text-white">
        <span className="font-display text-lg">{title}</span>
        <span className="text-xs font-semibold text-mint">Omnia Bio Wellness</span>
      </figcaption>
      <dl>
        {rows.map((r) => (
          <div key={r.field} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-silver px-4 py-3 last:border-b-0 sm:grid-cols-[10rem_1fr]">
            <dt className="text-sm font-medium text-forest">{r.field}</dt>
            <dd className="text-[0.9375rem] font-medium text-charcoal">{r.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="border-t border-silver bg-off-white px-4 py-3 text-xs text-charcoal/80">{note}</p>}
    </figure>
  );
}

export const CLASS_LABEL: Record<string, string> = { non_drug: "Non-drug", otc: "Over the counter", prescription: "Prescription", investigational: "Investigational", unknown: "Unknown" };
