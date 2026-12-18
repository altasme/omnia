import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, ChevronRight, Info, type LucideIcon } from "lucide-react";
import { dataCache, type Stage } from "./adminApi";

// Admin design system. One set of primitives so every screen reads the same: surfaces, controls, status, tables, page frames.
export const card = "min-w-0 rounded-lg border border-silver bg-white shadow-[0_1px_2px_rgba(6,78,69,0.05)]";
export const btn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-emerald text-white shadow-sm hover:bg-forest`;
export const btnOutline = `${btn} border border-[#9aa6a3] bg-white text-charcoal hover:border-emerald hover:bg-pale-green`;
export const btnDanger = `${btn} border border-[#c9a0a0] bg-white text-[#8a1c1c] hover:bg-[#fbeeee]`;
export const btnGhost = `${btn} text-forest hover:bg-pale-green`;

export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "ok" | "warn"; children: ReactNode }) {
  const map = {
    info: { cls: "border-silver bg-white text-charcoal", Icon: Info, ic: "text-forest" },
    ok: { cls: "border-mint bg-pale-green text-emerald", Icon: CheckCircle2, ic: "text-forest" },
    error: { cls: "border-[#e2b9b9] bg-[#fbeeee] text-[#6b1414]", Icon: AlertCircle, ic: "text-[#8a1c1c]" },
    warn: { cls: "border-[#ecd9a8] bg-[#fbf5e4] text-[#5b4300]", Icon: AlertCircle, ic: "text-[#8a5a00]" },
  }[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${map.cls}`}>
      <map.Icon size={18} className={`mt-0.5 shrink-0 ${map.ic}`} aria-hidden="true" /><div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

type Tone = "neutral" | "brand" | "soft" | "warn" | "danger";
const TONES: Record<Tone, string> = {
  neutral: "bg-off-white text-charcoal ring-1 ring-inset ring-silver",
  brand: "bg-emerald text-white",
  soft: "bg-pale-green text-emerald ring-1 ring-inset ring-mint",
  warn: "bg-[#fbf5e4] text-[#6b4a00] ring-1 ring-inset ring-[#ecd9a8]",
  danger: "bg-[#fbeeee] text-[#8a1c1c] ring-1 ring-inset ring-[#e2b9b9]",
};
const DOTS: Record<Tone, string> = { neutral: "bg-charcoal/50", brand: "bg-mint", soft: "bg-forest", warn: "bg-[#c08a00]", danger: "bg-[#b42323]" };
// Kept for existing call sites: plain, dark, soft.
export function Badge({ children, tone = "neutral", dot }: { children: ReactNode; tone?: Tone | "plain" | "dark"; dot?: boolean }) {
  const t: Tone = tone === "plain" ? "neutral" : tone === "dark" ? "brand" : tone;
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[t]}`}>{dot && <span className={`size-1.5 rounded-full ${DOTS[t]}`} aria-hidden="true" />}{children}</span>;
}
const STAGE_TONE: Record<Stage, Tone> = { pending: "warn", processing: "neutral", shipped: "soft", completed: "brand", cancelled: "danger" };
export function StageBadge({ stage, label }: { stage: Stage; label: string }) { return <Badge tone={STAGE_TONE[stage]} dot>{label}</Badge>; }

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <label className={`block ${className}`}><span className="field-label">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-charcoal/75">{hint}</span>}</label>;
}

// Accessible switch. Used wherever the old UI had a bare checkbox for an on/off setting.
export function Toggle({ checked, onChange, label, hint, disabled, compact }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean; compact?: boolean }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-emerald" : "bg-[#8d9a97]"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
      </button>
      <span className={compact ? "sr-only" : ""}><span className="block text-sm font-medium text-charcoal">{label}</span>{hint && <span className="block text-xs text-charcoal/75">{hint}</span>}</span>
    </label>
  );
}

export function PageHeader({ title, desc, actions, back }: { title: ReactNode; desc?: ReactNode; actions?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className="mb-6">
      {back && <Link to={back.to} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-forest hover:text-emerald"><ChevronRight size={14} className="rotate-180" aria-hidden="true" />{back.label}</Link>}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0"><h1>{title}</h1>{desc && <p className="mt-1 max-w-2xl text-sm text-charcoal/80">{desc}</p>}</div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({ title, desc, actions, children, pad = true, className = "" }: { title?: ReactNode; desc?: ReactNode; actions?: ReactNode; children: ReactNode; pad?: boolean; className?: string }) {
  return (
    <section className={`${card} ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-silver px-5 py-4">
          <div><h2>{title}</h2>{desc && <p className="mt-0.5 text-sm text-charcoal/75">{desc}</p>}</div>{actions}
        </div>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Empty({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-pale-green text-forest"><Icon size={22} /></span>
      <p className="mt-4 font-semibold text-charcoal">{title}</p>{body && <p className="mt-1 max-w-sm text-sm text-charcoal/75">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Loading({ rows = 4 }: { rows?: number }) {
  return <div className="space-y-3" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-12 animate-pulse rounded-md bg-silver/60 motion-reduce:animate-none" />)}</div>;
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  return <span aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.38 }} className="inline-grid shrink-0 place-items-center rounded-full bg-mint font-semibold text-emerald">{initials}</span>;
}

// Loads data, exposes reload(). Errors are shown by the caller. Pass a key to show the last answer at once while it refreshes.
export function useData<T>(loader: () => Promise<T>, deps: unknown[] = [], key?: string) {
  const [data, setData] = useState<T | null>(() => (key && dataCache.has(key) ? (dataCache.get(key) as T) : null));
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    if (key && dataCache.has(key)) setData(dataCache.get(key) as T);
    loader().then((d) => { if (on) { if (key) dataCache.set(key, d); setData(d); setError(""); } }).catch((e) => on && setError(e instanceof Error ? e.message : "Could not load."));
    return () => { on = false; };
  }, [...deps, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, reload, setData };
}
export const errText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
