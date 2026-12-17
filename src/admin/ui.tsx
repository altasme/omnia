import { useCallback, useEffect, useState, type ReactNode } from "react";

export const card = "rounded-brand border border-silver bg-white p-5 md:p-6";
export const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-brand px-4 text-[0.9375rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-emerald text-white hover:bg-forest`;
export const btnOutline = `${btn} border border-emerald text-emerald hover:bg-pale-green`;
export const btnDanger = `${btn} border border-charcoal text-charcoal hover:bg-off-white`;

export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "ok"; children: ReactNode }) {
  const cls = kind === "error" ? "border-charcoal bg-off-white" : kind === "ok" ? "border-emerald bg-pale-green" : "border-silver bg-off-white";
  return <div role={kind === "error" ? "alert" : "status"} className={`rounded-brand border p-4 text-[0.9375rem] ${cls}`}>{children}</div>;
}
export function Badge({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "dark" | "soft" }) {
  const cls = tone === "dark" ? "bg-emerald text-white" : tone === "soft" ? "bg-pale-green text-emerald" : "border border-silver text-charcoal";
  return <span className={`inline-flex items-center rounded-brand px-2.5 py-1 text-xs font-semibold ${cls}`}>{children}</span>;
}
export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <label className={`block ${className}`}><span className="field-label">{label}</span>{children}{hint && <span className="mt-1 block text-sm text-charcoal/75">{hint}</span>}</label>;
}

// Loads data, exposes reload(). Errors are shown by the caller.
export function useData<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    loader().then((d) => { if (on) { setData(d); setError(""); } }).catch((e) => on && setError(e instanceof Error ? e.message : "Could not load."));
    return () => { on = false; };
  }, [...deps, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, reload, setData };
}
export const errText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
