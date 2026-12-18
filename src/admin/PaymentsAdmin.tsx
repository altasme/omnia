import { useEffect, useState } from "react";
import { ChevronDown, Plus, QrCode, Trash2, Upload, Wallet, X } from "lucide-react";
import { adm, uploadPhoto, type PaymentMethodAdmin } from "./adminApi";
import { Badge, btnDanger, btnGhost, btnOutline, btnPrimary, Card, Empty, errText, Field, Loading, Notice, PageHeader, Toggle, useData } from "./ui";
import { kindLabel, needsReceipt, PAYMENT_KINDS, type PaymentKind } from "../lib/payments";

const BLANK: PaymentMethodAdmin = { id: "", kind: "gcash", name: "GCash", accountName: "", accountNumber: "", bankName: "", instructions: "", qrUrl: "", active: true };

function MethodCard({ m, startOpen, onSaved, onCancel }: { m: PaymentMethodAdmin; startOpen: boolean; onSaved: () => void; onCancel?: () => void }) {
  const isNew = !m.id;
  const [open, setOpen] = useState(startOpen);
  const [f, setF] = useState(m);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [up, setUp] = useState(false);
  useEffect(() => { setF(m); }, [m]);
  const online = needsReceipt(f.kind);
  const set = <K extends keyof PaymentMethodAdmin>(k: K, v: PaymentMethodAdmin[K]) => setF((x) => ({ ...x, [k]: v }));
  const dirty = JSON.stringify(f) !== JSON.stringify(m);

  function changeKind(kind: PaymentKind) {
    // Keep the display name in step with the type until the admin has typed their own.
    const auto = f.name === "" || PAYMENT_KINDS.some((k) => k.label === f.name);
    setF((x) => ({ ...x, kind, name: auto ? kindLabel(kind) : x.name }));
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await adm(isNew ? "/payments" : `/payments/${m.id}`, { method: isNew ? "POST" : "PUT", json: f }); onSaved(); if (isNew) onCancel?.(); } catch (x) { setErr(errText(x)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`Remove "${m.name}"? Customers will no longer see it. Past orders keep their record.`)) return;
    setBusy(true); try { await adm(`/payments/${m.id}`, { method: "DELETE" }); onSaved(); } catch (x) { setErr(errText(x)); setBusy(false); }
  }
  async function upload(file: File | undefined) {
    if (!file) return; setUp(true); setErr("");
    try { set("qrUrl", await uploadPhoto(file)); } catch (x) { setErr(errText(x)); } finally { setUp(false); }
  }

  return (
    <section className="min-w-0 rounded-lg border border-silver bg-white shadow-[0_1px_2px_rgba(6,78,69,0.05)]">
      <button type="button" className="flex w-full items-center gap-3 px-5 py-4 text-left" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-pale-green text-forest"><Wallet size={18} aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2"><span className="font-semibold">{isNew ? "New payment method" : m.name}</span>{!isNew && <Badge tone={m.active ? "soft" : "neutral"} dot>{m.active ? "Shown to customers" : "Hidden"}</Badge>}</span>
          <span className="block truncate text-sm text-charcoal/75">{isNew ? "Fill in the details below." : [kindLabel(m.kind), m.accountName, m.accountNumber].filter(Boolean).join(" · ")}</span>
        </span>
        <ChevronDown size={18} className={`shrink-0 text-charcoal/60 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <form onSubmit={save} className="space-y-5 border-t border-silver p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select className="input" value={f.kind} onChange={(e) => changeKind(e.target.value as PaymentKind)}>{PAYMENT_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select>
            </Field>
            <Field label="Name shown to customers"><input className="input" required maxLength={60} value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
            {online && <>
              {f.kind === "bank" && <Field label="Bank name"><input className="input" required maxLength={80} value={f.bankName} onChange={(e) => set("bankName", e.target.value)} placeholder="e.g. BDO" /></Field>}
              <Field label="Account name"><input className="input" required maxLength={80} value={f.accountName} onChange={(e) => set("accountName", e.target.value)} /></Field>
              <Field label={f.kind === "bank" ? "Account number" : "Mobile number"}><input className="input" required maxLength={60} value={f.accountNumber} onChange={(e) => set("accountNumber", e.target.value)} inputMode={f.kind === "bank" ? "numeric" : "tel"} /></Field>
            </>}
          </div>

          {online && (
            <div>
              <span className="field-label">QR code (optional)</span>
              <div className="mt-1 flex flex-wrap items-center gap-4">
                {f.qrUrl ? <img src={f.qrUrl} alt="QR code preview" width="96" height="96" className="size-24 rounded-md border border-silver bg-white object-contain p-1" />
                  : <span className="grid size-24 place-items-center rounded-md border border-dashed border-[#8d9a97] text-charcoal/60"><QrCode size={28} aria-hidden="true" /></span>}
                <div className="flex flex-wrap gap-2">
                  <label className={`${btnOutline} cursor-pointer`}><Upload size={16} aria-hidden="true" /> {up ? "Uploading..." : f.qrUrl ? "Replace QR" : "Upload QR"}
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} /></label>
                  {f.qrUrl && <button type="button" className={btnGhost} onClick={() => set("qrUrl", "")}><X size={16} aria-hidden="true" /> Remove</button>}
                </div>
              </div>
              <p className="mt-1 text-xs text-charcoal/75">Customers see this on the payment screen. Leave it out if there is no QR.</p>
            </div>
          )}

          <Field label="Instructions for the customer (optional)" hint={online ? "For example: use your order number as the reference." : "For example: please prepare the exact amount."}>
            <textarea className="input py-3" rows={3} maxLength={600} value={f.instructions} onChange={(e) => set("instructions", e.target.value)} />
          </Field>
          {!online && <Notice>Cash on delivery needs no receipt. The customer chooses it and the order waits for you to confirm it.</Notice>}
          <Toggle checked={f.active} onChange={(v) => set("active", v)} label="Show this method to customers" hint="Switch off to hide it without deleting it." />
          {err && <Notice kind="error">{err}</Notice>}
          <div className="flex flex-wrap items-center gap-3">
            <button className={btnPrimary} disabled={busy || up || (!isNew && !dirty)}>{busy ? "Saving..." : isNew ? "Add payment method" : "Save changes"}</button>
            {isNew ? <button type="button" className={btnOutline} onClick={onCancel}>Cancel</button> : <button type="button" className={`${btnDanger} ml-auto`} onClick={remove} disabled={busy}><Trash2 size={16} aria-hidden="true" /> Remove</button>}
          </div>
        </form>
      )}
    </section>
  );
}

export default function PaymentsAdmin() {
  const { data, error, reload } = useData(() => adm<{ methods: PaymentMethodAdmin[] }>("/payments"), [], "payments");
  const [adding, setAdding] = useState(false);
  const active = data?.methods.filter((m) => m.active).length ?? 0;
  return (
    <div className="max-w-3xl">
      <PageHeader title="Payment methods" desc="How customers can pay. They see the active methods on the payment screen after they place an order."
        actions={<button className={btnPrimary} onClick={() => setAdding(true)} disabled={adding}><Plus size={16} aria-hidden="true" /> Add payment method</button>} />
      {error && <Notice kind="error">{error}</Notice>}
      <div className="space-y-4">
        {data && active === 0 && !adding && <Notice kind="warn">No payment method is shown to customers. After they order, they are told you will contact them with payment instructions.</Notice>}
        {adding && <MethodCard m={BLANK} startOpen onSaved={() => { reload(); }} onCancel={() => setAdding(false)} />}
        {!data ? <Loading rows={2} /> : data.methods.length === 0 && !adding ? (
          <Card pad={false}><Empty icon={Wallet} title="No payment methods yet" body="Add GCash, Maya, a bank account or cash on delivery." action={<button className={btnPrimary} onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> Add payment method</button>} /></Card>
        ) : data.methods.map((m) => <MethodCard key={m.id} m={m} startOpen={false} onSaved={reload} />)}
      </div>
    </div>
  );
}
