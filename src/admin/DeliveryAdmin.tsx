import { useEffect, useState } from "react";
import { ChevronDown, MapPin, Plus, Trash2, Truck } from "lucide-react";
import { adm, type Provider } from "./adminApi";
import { Badge, btnDanger, btnOutline, btnPrimary, Card, Empty, errText, Field, Loading, Notice, PageHeader, Toggle, useData } from "./ui";
import { REGIONS } from "../data/regions";
import { parsePesos, toPesosInput } from "../lib/money";

type Row = { on: boolean; fee: string; eta: string };

export default function DeliveryAdmin() {
  const { data, error, reload } = useData(() => adm<{ providers: Provider[] }>("/delivery"));
  const [name, setName] = useState(""), [err, setErr] = useState("");
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await adm("/delivery", { method: "POST", json: { name } }); setName(""); reload(); } catch (x) { setErr(errText(x)); }
  }
  const covered = new Set(data?.providers.filter((p) => p.active).flatMap((p) => p.rules.filter((r) => r.active).map((r) => r.region)));
  const gaps = REGIONS.length - covered.size;
  return (
    <div className="max-w-5xl">
      <PageHeader title="Delivery" desc="Providers, fees and coverage. At checkout customers see the providers that serve the region of their address." />
      {error && <Notice kind="error">{error}</Notice>}
      <div className="space-y-6">
        {data && data.providers.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-silver bg-white p-4"><p className="text-sm text-charcoal/75">Providers</p><p className="tnum mt-1 text-2xl font-semibold">{data.providers.length}</p></div>
            <div className="rounded-lg border border-silver bg-white p-4"><p className="text-sm text-charcoal/75">Regions covered</p><p className="tnum mt-1 text-2xl font-semibold">{covered.size} <span className="text-base font-normal text-charcoal/60">of {REGIONS.length}</span></p></div>
            <div className={`rounded-lg border p-4 ${gaps ? "border-[#ecd9a8] bg-[#fbf5e4]" : "border-mint bg-pale-green"}`}><p className="text-sm text-charcoal/80">Orders blocked</p><p className="mt-1 text-sm font-medium">{gaps ? `${gaps} region${gaps === 1 ? " has" : "s have"} no provider, so orders from there cannot be placed.` : "Every region has a provider."}</p></div>
          </div>
        )}
        {!data ? <Loading rows={3} /> : data.providers.length === 0 ? (
          <Card pad={false}><Empty icon={Truck} title="No delivery providers yet" body="Add a provider, then switch on the regions it serves and set a fee for each. Customers cannot check out until a region is covered." /></Card>
        ) : data.providers.map((p, i) => <ProviderCard key={p.id} p={p} onChange={reload} defaultOpen={data.providers.length === 1 && i === 0} />)}
        <Card title="Add a delivery provider" desc="For example a courier or your own riders.">
          <form onSubmit={add} className="flex flex-wrap items-end gap-3">
            <Field label="Provider name" className="min-w-60 flex-1"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="e.g. Metro Express" /></Field>
            <button className={btnPrimary}><Plus size={16} /> Add provider</button>
            {err && <div className="w-full"><Notice kind="error">{err}</Notice></div>}
          </form>
        </Card>
      </div>
    </div>
  );
}

function ProviderCard({ p, onChange, defaultOpen }: { p: Provider; onChange: () => void; defaultOpen: boolean }) {
  const [name, setName] = useState(p.name), [note, setNote] = useState(p.note), [active, setActive] = useState(p.active);
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [open, setOpen] = useState(defaultOpen);
  const [err, setErr] = useState(""), [ok, setOk] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    const r: Record<string, Row> = {};
    for (const reg of REGIONS) { const x = p.rules.find((y) => y.region === reg.code); r[reg.code] = { on: !!x && x.active, fee: x ? toPesosInput(x.feeCentavos) : "", eta: x?.eta ?? "" }; }
    setRows(r); setName(p.name); setNote(p.note); setActive(p.active);
  }, [p]);
  const setRow = (code: string, patch: Partial<Row>) => setRows((s) => ({ ...s, [code]: { ...s[code], ...patch } }));
  const setAll = (on: boolean) => setRows((s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { ...v, on }])));

  async function save() {
    setErr(""); setOk("");
    const rules = [];
    for (const reg of REGIONS) {
      const r = rows[reg.code];
      if (!r.on && !r.fee && !r.eta) continue;
      const fee = r.fee.trim() === "" ? (r.on ? null : 0) : parsePesos(r.fee);
      if (fee === null) return setErr(`Enter a delivery fee for ${reg.label}, for example 150 or 0 for free delivery.`);
      rules.push({ region: reg.code, feeCentavos: fee, eta: r.eta, active: r.on });
    }
    setBusy(true);
    try {
      await adm(`/delivery/${p.id}`, { method: "PUT", json: { name, note, active } });
      await adm(`/delivery/${p.id}/rules`, { method: "PUT", json: { rules } });
      setOk("Saved."); onChange();
    } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`Delete ${p.name} and all of its regions and fees? Past orders keep the provider name.`)) return;
    try { await adm(`/delivery/${p.id}`, { method: "DELETE" }); onChange(); } catch (e) { setErr(errText(e)); }
  }
  const served = Object.values(rows).filter((r) => r.on).length;
  return (
    <section className="rounded-lg border border-silver bg-white shadow-[0_1px_2px_rgba(6,78,69,0.05)]" aria-label={p.name}>
      <div className="flex flex-wrap items-center gap-4 px-5 py-4">
        <span className="grid size-10 place-items-center rounded-lg bg-pale-green text-forest"><Truck size={20} /></span>
        <div className="min-w-0 flex-1"><h2 className="truncate">{p.name}</h2><p className="mt-0.5 flex items-center gap-2 text-sm text-charcoal/75"><MapPin size={14} aria-hidden="true" />{served} of {REGIONS.length} regions</p></div>
        <Badge tone={p.active ? "soft" : "neutral"} dot>{p.active ? "Active" : "Inactive"}</Badge>
        <button type="button" className={btnOutline} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide details" : "Edit"}<ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" /></button>
      </div>
      {open && (
        <div className="space-y-6 border-t border-silver px-5 py-5">
          <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
            <Field label="Provider name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Field>
            <Field label="Note shown to customers (optional)"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></Field>
            <div className="pb-2"><Toggle label="Active" checked={active} onChange={setActive} /></div>
          </div>
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3"><h3>Regions and fees</h3><Badge tone="soft">{served} on</Badge>
              <span className="ml-auto flex gap-2"><button type="button" className={btnOutline} onClick={() => setAll(true)}>Switch all on</button><button type="button" className={btnOutline} onClick={() => setAll(false)}>Switch all off</button></span></div>
            <div className="overflow-x-auto rounded-lg border border-silver">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead><tr><th className="th w-24">Serves</th><th className="th">Region</th><th className="th">Fee (PHP)</th><th className="th">Estimated time</th></tr></thead>
                <tbody>
                  {REGIONS.map((reg) => { const r = rows[reg.code]; if (!r) return null; return (
                    <tr key={reg.code} className={r.on ? "" : "bg-off-white/60"}>
                      <td className="td"><Toggle compact label={`Serves ${reg.label}`} checked={r.on} onChange={(v) => setRow(reg.code, { on: v })} /></td>
                      <td className={`td ${r.on ? "font-medium" : "text-charcoal/65"}`}>{reg.label}</td>
                      <td className="td"><input className="input !min-h-10 w-28" inputMode="decimal" aria-label={`Fee for ${reg.label}`} value={r.fee} onChange={(e) => setRow(reg.code, { fee: e.target.value })} placeholder="0.00" /></td>
                      <td className="td"><input className="input !min-h-10 w-44" aria-label={`Estimated time for ${reg.label}`} value={r.eta} onChange={(e) => setRow(reg.code, { eta: e.target.value })} placeholder="2 to 4 days" maxLength={60} /></td>
                    </tr>); })}
                </tbody>
              </table>
            </div>
          </div>
          {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
          <div className="flex flex-wrap gap-3"><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Saving..." : "Save provider"}</button><button className={`${btnDanger} ml-auto`} onClick={remove}><Trash2 size={16} /> Delete provider</button></div>
        </div>
      )}
    </section>
  );
}
