import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adm, type Provider } from "./adminApi";
import { Badge, btnDanger, btnOutline, btnPrimary, card, errText, Field, Notice, useData } from "./ui";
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
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-4xl">Delivery</h1>
      <Notice>Add each delivery provider, then switch on the regions it serves and set the fee for each. At checkout the customer sees the providers that serve the region of their address. A region with no provider cannot place an order.</Notice>
      {error && <Notice kind="error">{error}</Notice>}
      {!data ? <p>Loading...</p> : data.providers.map((p) => <ProviderCard key={p.id} p={p} onChange={reload} />)}
      <form onSubmit={add} className={`${card} flex flex-wrap items-end gap-3`}>
        <Field label="New delivery provider" className="min-w-60 flex-1"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required /></Field>
        <button className={btnPrimary}><Plus size={16} /> Add provider</button>
        {err && <div className="w-full"><Notice kind="error">{err}</Notice></div>}
      </form>
    </div>
  );
}

function ProviderCard({ p, onChange }: { p: Provider; onChange: () => void }) {
  const [name, setName] = useState(p.name), [note, setNote] = useState(p.note), [active, setActive] = useState(p.active);
  const [rows, setRows] = useState<Record<string, Row>>({});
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
    <section className={`${card} space-y-5`} aria-label={p.name}>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Provider name" className="min-w-56 flex-1"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Field>
        <Field label="Note shown to customers (optional)" className="min-w-56 flex-1"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></Field>
        <label className="flex min-h-12 items-center gap-3"><input type="checkbox" className="size-5 accent-emerald" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active</label>
      </div>
      <div className="flex flex-wrap items-center gap-3"><h2 className="text-2xl">Regions and fees</h2><Badge tone="soft">{served} of {REGIONS.length} regions on</Badge>
        <button type="button" className={btnOutline} onClick={() => setAll(true)}>Switch all on</button><button type="button" className={btnOutline} onClick={() => setAll(false)}>Switch all off</button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[0.9375rem]">
        <thead className="text-sm text-charcoal/80"><tr><th className="p-2">Serves</th><th className="p-2">Region</th><th className="p-2">Fee (PHP)</th><th className="p-2">Estimated time</th></tr></thead>
        <tbody className="divide-y divide-silver">
          {REGIONS.map((reg) => { const r = rows[reg.code]; if (!r) return null; return (
            <tr key={reg.code} className={r.on ? "" : "text-charcoal/60"}>
              <td className="p-2"><input type="checkbox" className="size-5 accent-emerald" aria-label={`Serves ${reg.label}`} checked={r.on} onChange={(e) => setRow(reg.code, { on: e.target.checked })} /></td>
              <td className="p-2">{reg.label}</td>
              <td className="p-2"><input className="input !min-h-10 w-28" inputMode="decimal" aria-label={`Fee for ${reg.label}`} value={r.fee} onChange={(e) => setRow(reg.code, { fee: e.target.value })} placeholder="0.00" /></td>
              <td className="p-2"><input className="input !min-h-10 w-44" aria-label={`Estimated time for ${reg.label}`} value={r.eta} onChange={(e) => setRow(reg.code, { eta: e.target.value })} placeholder="2 to 4 days" maxLength={60} /></td>
            </tr>); })}
        </tbody></table></div>
      {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
      <div className="flex flex-wrap gap-3"><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Saving..." : "Save provider"}</button><button className={`${btnDanger} ml-auto`} onClick={remove}><Trash2 size={16} /> Delete provider</button></div>
    </section>
  );
}
