import { useState } from "react";
import { savePay } from "../lib/payState";
import { Link } from "react-router-dom";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";
import { api, ApiError } from "../lib/api";
import { formatPHP } from "../lib/money";
import { getChannels } from "../lib/cta";

type Found = { number: string; status: "pending" | "processing" | "shipped" | "completed" | "cancelled"; paymentStatus: "unpaid" | "submitted" | "confirmed"; paymentMethod: { kind: string; name: string } | null; orderedAt: string; shippedAt: string | null; completedAt: string | null; trackingNumber: string | null; courier: string | null; deliveryBy: string | null; totalCentavos: number };
const STEPS = [
  { key: "pending", label: "Order received", text: "We have your order and are confirming it." },
  { key: "processing", label: "Processing", text: "Your order is confirmed and we are preparing it." },
  { key: "shipped", label: "Shipped out", text: "Your order is on its way." },
  { key: "completed", label: "Completed", text: "Your order has been delivered." },
] as const;
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" }) : "");

// Order lookup. Needs the order number and the mobile number used on the order. Shows the stage and tracking number only.
export function Component() {
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Found | null>(null);
  const channels = getChannels(order ? `Hello Omnia, my order number is ${order.number}.` : undefined).filter((c) => c.id !== "facebook" && c.id !== "instagram");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setOrder(null);
    try { setOrder(await api<Found>("/api/orders/track", { method: "POST", json: { number, phone } })); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }
  const at = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <>
      <Seo title="Track your order" description="Check the status of your Omnia order." path="/track-order" noindex />
      <PageHeader title="Track your order." trail={[{ label: "Track your order" }]}>Enter your order number and the mobile number you used when ordering.</PageHeader>
      <section className="bg-white"><div className="container-x grid gap-12 py-12 lg:grid-cols-12 lg:py-16">
        <form onSubmit={submit} className="space-y-5 lg:col-span-5" noValidate>
          <label className="block"><span className="mb-1.5 block font-medium">Order number</span>
            <input className="input" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="OB-20261218-ABCD" autoComplete="off" maxLength={24} required /></label>
          <label className="block"><span className="mb-1.5 block font-medium">Mobile number</span>
            <input className="input" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0917 123 4567" autoComplete="tel" maxLength={20} required /></label>
          <Button type="submit" disabled={busy || !number.trim() || !phone.trim()}>{busy ? "Checking..." : "Track order"}</Button>
          <div aria-live="polite">{error && <p role="alert" className="rounded-[4px] border border-[#8a1c1c] bg-[#fbeeee] p-3 text-[#6b1414]">{error}</p>}</div>
        </form>
        <div className="lg:col-span-6 lg:col-start-7">
          {order ? (
            <div>
              <p className="text-sm text-forest">Order</p>
              <p className="font-display text-3xl text-emerald">{order.number}</p>
              <p className="mt-1 text-charcoal/85">Placed {day(order.orderedAt)}. Total <span className="price">{formatPHP(order.totalCentavos)}</span></p>
              {order.status === "cancelled" ? <p className="mt-8 rounded-[4px] border border-charcoal bg-off-white p-4">This order was not confirmed. Please contact us if you have any questions.</p> : <ol className="mt-8 space-y-0">
                {STEPS.map((s, i) => (
                  <li key={s.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span aria-hidden="true" className={`mt-1 h-4 w-4 rounded-full border-2 ${i <= at ? "border-emerald bg-emerald" : "border-silver bg-white"}`} />
                      {i < STEPS.length - 1 && <span aria-hidden="true" className={`w-0.5 flex-1 ${i < at ? "bg-emerald" : "bg-silver"}`} />}
                    </div>
                    <div className="pb-8">
                      <p className={`font-medium ${i <= at ? "text-emerald" : "text-charcoal/70"}`}>{s.label}{i === at && <span className="ml-2 text-sm font-normal text-forest">Current stage</span>}</p>
                      <p className="text-charcoal/80">{s.text}</p>
                      {s.key === "pending" && order.status === "pending" && (order.paymentStatus === "unpaid"
                        ? <p className="mt-2">We are waiting for your payment. <Link to="/payment" onClick={() => savePay({ number: order.number, phone })} className="font-medium text-emerald underline underline-offset-4">Complete your payment</Link></p>
                        : <p className="mt-2">We received your {order.paymentMethod ? order.paymentMethod.name : "payment"} details and are checking them.</p>)}
                      {s.key === "shipped" && order.trackingNumber && (
                        <p className="mt-2">Tracking number: <strong className="select-all">{order.trackingNumber}</strong>{order.courier ? ` (${order.courier})` : ""}{order.shippedAt ? `, shipped ${day(order.shippedAt)}` : ""}</p>
                      )}
                      {s.key === "completed" && order.completedAt && <p className="mt-2 text-sm">{day(order.completedAt)}</p>}
                    </div>
                  </li>
                ))}
              </ol>}
              {channels.length > 0 && <div className="mt-2 flex flex-wrap gap-3">{channels.map((c) => <Button key={c.id} href={c.href} external={c.external} variant="outline">Message us about this order</Button>).slice(0, 1)}</div>}
            </div>
          ) : (
            <p className="text-charcoal/80">Your order number was shown when you placed your order. If you cannot find it, contact us.</p>
          )}
        </div>
      </div></section>
    </>
  );
}
