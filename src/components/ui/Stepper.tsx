import { Minus, Plus } from "lucide-react";
export function Stepper({ value, onChange, label, min = 1 }: { value: number; onChange: (n: number) => void; label: string; min?: number }) {
  return (
    <div className="inline-flex items-center rounded-brand border border-charcoal/60 bg-white" role="group" aria-label={label}>
      <button type="button" className="grid size-11 place-items-center disabled:opacity-40" aria-label="Decrease quantity" onClick={() => onChange(value - 1)} disabled={value <= min}><Minus size={16} /></button>
      <span className="min-w-9 text-center font-medium" aria-live="polite">{value}</span>
      <button type="button" className="grid size-11 place-items-center" aria-label="Increase quantity" onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  );
}
