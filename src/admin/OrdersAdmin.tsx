import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { adm, fmtDate, stageLabel, STAGES, type Order } from "./adminApi";
import { Badge, btnOutline, btnPrimary, card, errText, Field, Notice, useData } from "./ui";
import { formatPHP } from "../lib/money";
import { regionLabel } from "../data/regions";

const tone = (s: string) => (s === "completed" ? "dark" : s === "shipped" ? "soft" : "plain") as "dark" | "soft" | "plain";

export default function OrdersAdmin() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "", q = params.get("q") ?? "";
  const [text, setText] = useState(q);
  useEffect(() => { const t = setTimeout(() => { const p = new URLSearchParams(params); text ? p.set("q", text) : p.delete("q"); setParams(p, { replace: true }); }, 300); return () => clearTimeout(t); }, [text]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data, error } = useData(() => adm<{ orders: Order[] }>(`/orders?${new URLSearchParams({ ...(status && { status }), ...(q && { q }) })}`), [status, q]);
  const tab = (id: string, label: string) => (
    <button key={id} onClick={() => { const p = new URLSearchParams(params); id ? p.set("status", id) : p.delete("status"); setParams(p, { replace: true }); }}
      className={`min-h-11 rounded-brand px-4 text-[0.9375rem] font-medium ${status === id ? "bg-emerald text-white" : "border border-silver bg-white hover:border-emerald"}`} aria-pressed={status === id}>{label}</button>
  );
  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Orders</h1>
      <div className="flex flex-wrap items-center gap-2">{tab("", "All")}{STAGES.map((s) => tab(s.id, s.label))}
        <input className="input ml-auto w-full sm:w-72" type="search" placeholder="Search order, name or tracking" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search orders" /></div>
      {error && <Notice kind="error">{error}</Notice>}
      {!data ? <p>Loading...</p> : data.orders.length === 0 ? <p className="text-charcoal/80">No orders found.</p> : (
        <div className="overflow-x-auto rounded-brand border border-silver bg-white">
          <table className="w-full min-w-[640px] text-left text-[0.9375rem]">
            <thead className="border-b border-silver text-sm text-charcoal/80"><tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Region</th><th className="p-3">Total</th><th className="p-3">Stage</th><th className="p-3">Placed</th></tr></thead>
            <tbody className="divide-y divide-silver">
              {data.orders.map((o) => (
                <tr key={o.id} className="hover:bg-pale-green">
                  <td className="p-3 font-medium"><Link to={`/admin/orders/${o.id}`} className="text-emerald underline underline-offset-4">{o.number}</Link></td>
                  <td className="p-3">{o.customer.name}</td><td className="p-3">{o.address.region}</td>
                  <td className="p-3">{formatPHP(o.totalCentavos)}</td><td className="p-3"><Badge tone={tone(o.status)}>{stageLabel(o.status)}</Badge></td><td className="p-3 text-charcoal/80">{fmtDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function OrderDetail() {
  const { id = "" } = useParams();
  const { data, error, setData } = useData(() => adm<{ order: Order }>(`/orders/${id}`), [id]);
  const o = data?.order;
  const [tracking, setTracking] = useState(""), [courier, setCourier] = useState(""), [err, setErr] = useState(""), [ok, setOk] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { if (o) { setTracking(o.trackingNumber ?? ""); setCourier(o.courier ?? o.providerName ?? ""); } }, [o?.id, o?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function patch(body: Record<string, string>, done: string) {
    setBusy(true); setErr(""); setOk("");
    try { setData(await adm<{ order: Order }>(`/orders/${id}`, { method: "PATCH", json: body })); setOk(done); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }
  if (error) return <Notice kind="error">{error}</Notice>;
  if (!o) return <p>Loading...</p>;
  const step = STAGES.findIndex((s) => s.id === o.status);
  const a = o.address;
  return (
    <div className="space-y-8">
      <p><Link to="/admin/orders" className="text-sm font-medium text-forest underline underline-offset-4">All orders</Link></p>
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl">{o.number}</h1><Badge tone={tone(o.status)}>{stageLabel(o.status)}</Badge></div>

      <ol className="grid gap-2 sm:grid-cols-3" aria-label="Order stage">
        {STAGES.map((s, i) => <li key={s.id} aria-current={i === step ? "step" : undefined} className={`rounded-brand border p-3 text-center font-medium ${i <= step ? "border-emerald bg-emerald text-white" : "border-silver bg-white text-charcoal/70"}`}>{s.label}</li>)}
      </ol>

      <section className={`${card} space-y-4`} aria-labelledby="stage-h">
        <h2 id="stage-h" className="text-2xl">Update stage</h2>
        {o.status === "processing" && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); patch({ status: "shipped", trackingNumber: tracking, courier }, "Marked as shipped out."); }}>
            <Field label="Tracking number (required)"><input className="input" required value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={60} autoComplete="off" /></Field>
            <Field label="Courier"><input className="input" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={60} /></Field>
            <div className="sm:col-span-2"><button className={btnPrimary} disabled={busy || !tracking.trim()}>Mark as shipped out</button></div>
          </form>
        )}
        {o.status === "shipped" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tracking number"><input className="input" value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={60} /></Field>
              <Field label="Courier"><input className="input" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={60} /></Field>
            </div>
            <div className="flex flex-wrap gap-3">
              <button className={btnOutline} disabled={busy || !tracking.trim() || tracking === (o.trackingNumber ?? "")} onClick={() => patch({ trackingNumber: tracking, courier }, "Tracking updated.")}>Save tracking</button>
              <button className={btnPrimary} disabled={busy} onClick={() => patch({ status: "completed" }, "Marked as completed.")}>Mark as completed</button>
            </div>
          </div>
        )}
        {o.status === "completed" && <p>This order is completed.{o.trackingNumber && <> Tracking: <strong>{o.trackingNumber}</strong>{o.courier && ` (${o.courier})`}.</>}</p>}
        {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}><h2 className="mb-3 text-2xl">Customer</h2>
          <p className="font-medium">{o.customer.name}</p>
          <p><a className="text-emerald underline underline-offset-4" href={`tel:${o.customer.phone}`}>{o.customer.phone}</a></p>
          {o.customer.email && <p><a className="text-emerald underline underline-offset-4" href={`mailto:${o.customer.email}`}>{o.customer.email}</a></p>}
          <h3 className="mb-1 mt-5 font-semibold">Delivery address</h3>
          <p>{a.street}<br />{a.barangay}, {a.city}<br />{a.province} {a.postal}<br />{regionLabel(a.region)}</p>
          {o.notes && <><h3 className="mb-1 mt-5 font-semibold">Customer notes</h3><p className="whitespace-pre-wrap">{o.notes}</p></>}
        </section>
        <section className={card}><h2 className="mb-3 text-2xl">Items</h2>
          <ul className="divide-y divide-silver">{o.items.map((i) => <li key={i.id} className="flex justify-between gap-4 py-2"><span>{i.qty} x {i.name}</span><span>{formatPHP(i.unitCentavos * i.qty)}</span></li>)}</ul>
          <dl className="mt-3 space-y-1 border-t border-silver pt-3">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPHP(o.subtotalCentavos)}</dd></div>
            <div className="flex justify-between"><dt>Delivery{o.providerName && ` (${o.providerName})`}</dt><dd>{formatPHP(o.deliveryFeeCentavos)}</dd></div>
            <div className="flex justify-between border-t border-silver pt-2 text-lg font-semibold"><dt>Total</dt><dd>{formatPHP(o.totalCentavos)}</dd></div>
          </dl>
          <p className="mt-3 text-sm text-charcoal/80">Payment is arranged by you with the customer. Prices are as listed when the order was placed.</p>
        </section>
      </div>

      <section className={card}><h2 className="mb-3 text-2xl">History</h2>
        <ol className="space-y-2">{o.history.map((h, i) => <li key={i} className="flex flex-wrap gap-x-3"><span className="text-charcoal/80">{fmtDate(h.at)}</span><span className="font-medium">{stageLabel(h.status)}</span><span>{h.note}</span><span className="text-charcoal/70">by {h.by}</span></li>)}</ol>
      </section>
    </div>
  );
}
