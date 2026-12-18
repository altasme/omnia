import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Check, ClipboardList, ExternalLink, Mail, MapPin, Phone, ReceiptText, Search, StickyNote, Trash2, Truck, XCircle } from "lucide-react";
import { adm, fmtDate, payStatusLabel, StatsCtx, stageLabel, STAGES, type Order, type OrderListItem, type PayStatus } from "./adminApi";
import { Avatar, Badge, btnDanger, btnOutline, btnPrimary, Card, Empty, errText, Field, Loading, Notice, PageHeader, StageBadge, Toggle, useData } from "./ui";
import { formatPHP } from "../lib/money";
import { regionLabel } from "../data/regions";

export default function OrdersAdmin() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "", q = params.get("q") ?? "";
  const [text, setText] = useState(q);
  useEffect(() => { const t = setTimeout(() => { const p = new URLSearchParams(params); text ? p.set("q", text) : p.delete("q"); setParams(p, { replace: true }); }, 300); return () => clearTimeout(t); }, [text]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data, error } = useData(() => adm<{ orders: OrderListItem[] }>(`/orders?${new URLSearchParams({ ...(status && { status }), ...(q && { q }) })}`), [status, q], `orders:${status}:${q}`);
  const { stats } = useContext(StatsCtx);
  const total = stats ? Object.values(stats.orders).reduce((a, b) => a + b, 0) : null;
  const tab = (id: string, label: string, n: number | null | undefined) => (
    <button key={id} onClick={() => { const p = new URLSearchParams(params); id ? p.set("status", id) : p.delete("status"); setParams(p, { replace: true }); }}
      className={`inline-flex min-h-10 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${status === id ? "border-emerald text-emerald" : "border-transparent text-charcoal/75 hover:text-charcoal"}`} aria-pressed={status === id}>
      {label}{n != null && <span className={`tnum rounded-full px-2 py-0.5 text-xs ${status === id ? "bg-emerald text-white" : "bg-silver/70 text-charcoal/80"}`}>{n}</span>}
    </button>
  );
  return (
    <div>
      <PageHeader title="Orders" desc="Every order placed on the website. New orders wait in To confirm until you have checked the payment." />
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-silver px-3 pt-1 sm:px-4">
          <div className="-mb-px flex flex-wrap">{tab("", "All", total)}{STAGES.map((s) => tab(s.id, s.label, stats?.orders[s.id] ?? null))}{(stats?.orders.cancelled ?? 0) > 0 && tab("cancelled", "Cancelled", stats?.orders.cancelled)}</div>
          <label className="relative my-2 ml-auto w-full sm:w-72">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/60" aria-hidden="true" />
            <input className="input !pl-9" type="search" placeholder="Search order, name or tracking" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search orders" />
          </label>
        </div>
        {error && <div className="p-4"><Notice kind="error">{error}</Notice></div>}
        {!data ? <div className="p-5"><Loading /></div> : data.orders.length === 0 ? (
          <Empty icon={ClipboardList} title={q || status ? "No orders match" : "No orders yet"} body={q || status ? "Try another stage or search term." : "Orders appear here as soon as customers place them."} />
        ) : (<>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead><tr><th className="th">Order</th><th className="th">Customer</th><th className="th">Region</th><th className="th">Stage</th><th className="th">Payment</th><th className="th text-right">Total</th><th className="th">Placed</th></tr></thead>
              <tbody>
                {data.orders.map((o) => (
                  <tr key={o.id} className="row-link">
                    <td className="td font-semibold"><Link to={`/admin/orders/${o.id}`} className="text-emerald hover:underline">{o.number}</Link></td>
                    <td className="td"><span className="flex items-center gap-3"><Avatar name={o.customer.name} />{o.customer.name}</span></td>
                    <td className="td text-charcoal/80">{regionLabel(o.address.region)}</td>
                    <td className="td"><StageBadge stage={o.status} label={stageLabel(o.status)} /></td>
                    <td className="td"><PayCell p={o.payment} /></td>
                    <td className="td tnum text-right font-semibold">{formatPHP(o.totalCentavos)}</td>
                    <td className="td whitespace-nowrap text-charcoal/75">{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="divide-y divide-silver md:hidden">
            {data.orders.map((o) => (
              <li key={o.id}><Link to={`/admin/orders/${o.id}`} className="block space-y-2 px-4 py-4">
                <span className="flex items-center justify-between gap-3"><span className="font-semibold text-emerald">{o.number}</span><StageBadge stage={o.status} label={stageLabel(o.status)} /></span>
                <span className="flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2"><Avatar name={o.customer.name} size={28} />{o.customer.name}</span><span className="tnum font-semibold">{formatPHP(o.totalCentavos)}</span></span>
                <span className="block text-xs text-charcoal/70">{regionLabel(o.address.region)} · {fmtDate(o.createdAt)}</span>
              </Link></li>
            ))}
          </ul>
        </>)}
      </Card>
    </div>
  );
}

const PAY_TONE: Record<PayStatus, "neutral" | "warn" | "soft"> = { unpaid: "neutral", submitted: "warn", confirmed: "soft" };
function PayCell({ p }: { p: OrderListItem["payment"] }) {
  return <span className="flex flex-col items-start gap-1"><Badge tone={PAY_TONE[p.status]}>{payStatusLabel(p.status)}</Badge>{p.method && <span className="text-xs text-charcoal/70">{p.method.name}</span>}</span>;
}

function Stepper({ status }: { status: string }) {
  const at = STAGES.findIndex((s) => s.id === status);
  return (
    <ol className="flex items-center" aria-label="Order stage">
      {STAGES.map((s, i) => (
        <li key={s.id} aria-current={i === at ? "step" : undefined} className="flex flex-1 items-center last:flex-none">
          <span className="flex items-center gap-2.5">
            <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${i < at ? "bg-emerald text-white" : i === at ? "bg-emerald text-white ring-4 ring-mint" : "border border-[#8d9a97] bg-white text-charcoal/60"}`}>{i < at ? <Check size={16} /> : i + 1}</span>
            <span className={`hidden text-sm font-medium sm:block ${i <= at ? "text-charcoal" : "text-charcoal/60"}`}>{s.label}</span>
          </span>
          {i < STAGES.length - 1 && <span className={`mx-3 h-0.5 flex-1 rounded ${i < at ? "bg-emerald" : "bg-silver"}`} aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

export function OrderDetail() {
  const { id = "" } = useParams();
  const { data, error, setData } = useData(() => adm<{ order: Order }>(`/orders/${id}`), [id]);
  const o = data?.order;
  const { reload: reloadStats } = useContext(StatsCtx);
  const nav = useNavigate();
  const [tracking, setTracking] = useState(""), [courier, setCourier] = useState(""), [err, setErr] = useState(""), [ok, setOk] = useState(""), [busy, setBusy] = useState(false);
  const [withoutPayment, setWithoutPayment] = useState(false), [declining, setDeclining] = useState(false), [reason, setReason] = useState("");
  useEffect(() => { if (o) { setTracking(o.trackingNumber ?? ""); setCourier(o.courier ?? o.providerName ?? ""); } }, [o?.id, o?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function patch(body: Record<string, string | boolean>, done: string) {
    setBusy(true); setErr(""); setOk("");
    try { setData(await adm<{ order: Order }>(`/orders/${id}`, { method: "PATCH", json: body })); setOk(done); setDeclining(false); reloadStats(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`Permanently delete order ${o!.number}? This removes the order and its receipt and cannot be undone.`)) return;
    setBusy(true); setErr("");
    try { await adm(`/orders/${id}`, { method: "DELETE" }); reloadStats(); nav("/admin/orders"); } catch (e) { setErr(errText(e)); setBusy(false); }
  }
  if (error) return <Notice kind="error">{error}</Notice>;
  if (!o) return <Loading rows={5} />;
  const a = o.address;
  return (
    <div>
      <PageHeader back={{ to: "/admin/orders", label: "All orders" }}
        title={<span className="flex flex-wrap items-center gap-3">{o.number}<StageBadge stage={o.status} label={stageLabel(o.status)} /></span>}
        desc={`Placed ${fmtDate(o.createdAt)}`} />

      {o.status !== "cancelled" && <div className="mb-6 rounded-lg border border-silver bg-white px-5 py-5 shadow-[0_1px_2px_rgba(6,78,69,0.05)]"><Stepper status={o.status} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card title={o.status === "pending" ? "Confirm this order" : "Update stage"} desc={o.status === "pending" ? "Check the payment, then confirm the order to move it to Processing." : o.status === "processing" ? "Shipping an order needs a tracking number." : o.status === "shipped" ? "Mark it completed once it has been delivered." : o.status === "cancelled" ? "This order was cancelled." : "This order is complete."}>
            <div className="space-y-4">
              {o.status === "pending" && (<>
                {o.payment.status === "submitted"
                  ? <Notice kind="ok">The customer submitted a payment{o.payment.method ? ` with ${o.payment.method.name}` : ""}{o.payment.hasReceipt ? ". Check the receipt against the amount due before you confirm" : ""}.</Notice>
                  : <Notice kind="warn">The customer has not submitted a payment yet. Wait for it, or confirm without one if you have arranged payment another way.</Notice>}
                {o.payment.status !== "submitted" && <Toggle checked={withoutPayment} onChange={setWithoutPayment} label="Payment was arranged another way" hint="Lets you confirm without a submitted payment. This is recorded in the activity log." />}
                <div className="flex flex-wrap gap-3">
                  <button className={btnPrimary} disabled={busy || (o.payment.status !== "submitted" && !withoutPayment)} onClick={() => patch({ status: "processing", withoutPayment: o.payment.status !== "submitted" }, "Order confirmed. It is now Processing.")}><Check size={16} /> Confirm order</button>
                </div>
              </>)}
              {o.status === "processing" && (
                <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); patch({ status: "shipped", trackingNumber: tracking, courier }, "Marked as shipped out."); }}>
                  <Field label="Tracking number (required)"><input className="input" required value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={60} autoComplete="off" placeholder="e.g. PH1234567890" /></Field>
                  <Field label="Courier"><input className="input" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={60} /></Field>
                  <div className="sm:col-span-2"><button className={btnPrimary} disabled={busy || !tracking.trim()}><Truck size={16} /> Mark as shipped out</button></div>
                </form>
              )}
              {o.status === "shipped" && (<>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Tracking number"><input className="input" value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={60} /></Field>
                  <Field label="Courier"><input className="input" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={60} /></Field>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button className={btnOutline} disabled={busy || !tracking.trim() || tracking === (o.trackingNumber ?? "")} onClick={() => patch({ trackingNumber: tracking, courier }, "Tracking updated.")}>Save tracking</button>
                  <button className={btnPrimary} disabled={busy} onClick={() => patch({ status: "completed" }, "Marked as completed.")}><Check size={16} /> Mark as completed</button>
                </div>
              </>)}
              {o.status === "cancelled" && <p className="text-sm">This order was cancelled and will not be shipped.</p>}
              {(o.status === "pending" || o.status === "processing" || o.status === "shipped") && (
                <div className="border-t border-silver pt-4">
                  {!declining ? <button className={btnDanger} disabled={busy} onClick={() => { setDeclining(true); setErr(""); }}><XCircle size={16} aria-hidden="true" /> Cancel order</button> : (
                    <form className="space-y-3 rounded-md border border-silver bg-off-white p-4" onSubmit={(e) => { e.preventDefault(); patch({ status: "cancelled", reason }, "Order cancelled."); }}>
                      <Field label="Reason for cancelling (required)" hint="Kept in the activity log. The customer sees that the order was cancelled."><input className="input" required value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder="e.g. Receipt does not match the amount" /></Field>
                      <div className="flex flex-wrap gap-3"><button className={btnDanger} disabled={busy || !reason.trim()}>Cancel this order</button><button type="button" className={btnOutline} onClick={() => setDeclining(false)}>Keep order</button></div>
                    </form>
                  )}
                </div>
              )}
              {o.status === "completed" && <p className="text-sm">Completed{o.completedAt ? ` on ${fmtDate(o.completedAt)}` : ""}.{o.trackingNumber && <> Tracking <strong>{o.trackingNumber}</strong>{o.courier && ` (${o.courier})`}.</>}</p>}
              {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
            </div>
          </Card>

          <Card title="Items" pad={false}>
            <ul className="divide-y divide-silver">
              {o.items.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <span><span className="block font-medium">{i.name}</span><span className="tnum text-xs text-charcoal/70">{formatPHP(i.unitCentavos)} x {i.qty}</span></span>
                  <span className="tnum font-medium">{formatPHP(i.unitCentavos * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-silver bg-off-white px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal/80">Subtotal</dt><dd className="tnum">{formatPHP(o.subtotalCentavos)}</dd></div>
              <div className="flex justify-between"><dt className="text-charcoal/80">Delivery{o.providerName && ` (${o.providerName})`}</dt><dd className="tnum">{formatPHP(o.deliveryFeeCentavos)}</dd></div>
              <div className="flex justify-between border-t border-silver pt-2 text-base font-semibold"><dt>Total</dt><dd className="tnum">{formatPHP(o.totalCentavos)}</dd></div>
            </dl>
            <p className="px-5 pb-4 pt-3 text-xs text-charcoal/70">Prices are as listed when the order was placed.</p>
          </Card>

          <Card title="Activity">
            <ol className="relative space-y-5 border-l border-silver pl-6">
              {[...o.history].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[31px] top-1 grid size-4 place-items-center rounded-full border-2 border-white bg-forest" aria-hidden="true" />
                  <p className="text-sm"><span className="font-semibold">{stageLabel(h.status)}</span><span className="text-charcoal/80"> · {h.note}</span></p>
                  <p className="text-xs text-charcoal/70">{fmtDate(h.at)} by {h.by}</p>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="Delete order" desc="Removes this order and its receipt for good. This cannot be undone. To keep a record, cancel it instead.">
            <button className={btnDanger} disabled={busy} onClick={remove}><Trash2 size={16} aria-hidden="true" /> Delete order</button>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Payment" actions={<Badge tone={PAY_TONE[o.payment.status]}>{payStatusLabel(o.payment.status)}</Badge>}>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-charcoal/75">Method</dt><dd className="font-medium">{o.payment.method?.name ?? "Not chosen yet"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-charcoal/75">Amount due</dt><dd className="tnum font-medium">{formatPHP(o.totalCentavos)}</dd></div>
              {o.payment.submittedAt && <div className="flex justify-between gap-3"><dt className="text-charcoal/75">Submitted</dt><dd>{fmtDate(o.payment.submittedAt)}</dd></div>}
              {o.payment.confirmedAt && <div className="flex justify-between gap-3"><dt className="text-charcoal/75">Confirmed</dt><dd>{fmtDate(o.payment.confirmedAt)}{o.payment.confirmedBy && ` by ${o.payment.confirmedBy}`}</dd></div>}
            </dl>
            {o.payment.hasReceipt ? (
              <a href={`/api/admin/orders/${o.id}/receipt`} target="_blank" rel="noreferrer" className="mt-4 block overflow-hidden rounded-md border border-silver" aria-label="Open the receipt in a new tab">
                <img src={`/api/admin/orders/${o.id}/receipt`} alt={`Payment receipt for order ${o.number}`} loading="lazy" className="max-h-80 w-full bg-off-white object-contain" />
                <span className="flex items-center justify-center gap-2 border-t border-silver bg-off-white py-2 text-xs font-medium text-forest"><ReceiptText size={14} aria-hidden="true" /> Open full size <ExternalLink size={12} aria-hidden="true" /></span>
              </a>
            ) : <p className="mt-4 text-xs text-charcoal/70">{o.payment.method?.kind === "cod" ? "Cash on delivery. No receipt is needed." : "No receipt uploaded."}</p>}
          </Card>
          <Card title="Customer">
            <div className="flex items-center gap-3"><Avatar name={o.customer.name} size={40} /><p className="font-semibold">{o.customer.name}</p></div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-center gap-2.5"><Phone size={16} className="text-forest" aria-hidden="true" /><a className="text-emerald hover:underline" href={`tel:${o.customer.phone}`}>{o.customer.phone}</a></li>
              {o.customer.email && <li className="flex items-center gap-2.5"><Mail size={16} className="text-forest" aria-hidden="true" /><a className="break-all text-emerald hover:underline" href={`mailto:${o.customer.email}`}>{o.customer.email}</a></li>}
            </ul>
          </Card>
          <Card title="Delivery address">
            <div className="flex gap-2.5 text-sm"><MapPin size={16} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" /><p>{a.street}<br />{a.barangay}, {a.city}<br />{a.province} {a.postal}<br /><span className="font-medium">{regionLabel(a.region)}</span></p></div>
          </Card>
          {o.notes && <Card title="Customer notes"><div className="flex gap-2.5 text-sm"><StickyNote size={16} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" /><p className="whitespace-pre-wrap">{o.notes}</p></div></Card>}
        </div>
      </div>
    </div>
  );
}
