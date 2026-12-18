import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";
import { api, ApiError } from "../lib/api";
import { formatPHP } from "../lib/money";
import { loadPay, savePay, saveThanks, type PayState } from "../lib/payState";
import { RECEIPT_ACCEPT, RECEIPT_MAX_BYTES, type PublicPaymentMethod } from "../lib/payments";

type Info = { order: { number: string; totalCentavos: number; status: string; paymentStatus: string; method: { kind: string; name: string } | null; open: boolean }; methods: PublicPaymentMethod[] };

function CopyField({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 border-b border-silver py-3 last:border-0">
      <div className="min-w-0"><dt className="text-sm text-charcoal/75">{label}</dt><dd className="break-words font-medium">{value}</dd></div>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }).catch(() => {}); }}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-brand px-3 text-sm font-medium text-forest hover:bg-pale-green" aria-label={`Copy ${label}`}>
        {done ? <><Check size={16} aria-hidden="true" /> Copied</> : <><Copy size={16} aria-hidden="true" /> Copy</>}
      </button>
    </div>
  );
}

// The payment screen. The customer pays outside this site (GCash, Maya, bank transfer) and uploads a screenshot of the receipt,
// or chooses cash on delivery. Omnia checks the receipt in the admin and confirms the order.
export function Component() {
  const nav = useNavigate();
  const [who, setWho] = useState<PayState | null | undefined>(undefined); // undefined = not read yet
  const [info, setInfo] = useState<Info | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [lookup, setLookup] = useState({ number: "", phone: "" });
  const [method, setMethod] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setWho(loadPay()); }, []);
  useEffect(() => {
    if (!who) return;
    let on = true;
    api<Info>("/api/orders/payment-info", { method: "POST", json: who })
      .then((d) => { if (on) { setInfo(d); setLoadErr(""); if (d.methods.length === 1) setMethod(d.methods[0].id); } })
      .catch((e) => { if (on) { setLoadErr(e instanceof ApiError ? e.message : "Something went wrong. Please try again."); setWho(null); } });
    return () => { on = false; };
  }, [who]);
  useEffect(() => { if (!file) { setPreview(""); return; } const u = URL.createObjectURL(file); setPreview(u); return () => URL.revokeObjectURL(u); }, [file]);

  const chosen = info?.methods.find((m) => m.id === method);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setError("");
    if (f && !/^image\/(jpeg|png|webp)$/.test(f.type)) { setError("Upload the receipt as a JPG, PNG or WebP screenshot."); e.target.value = ""; setFile(null); return; }
    if (f && f.size > RECEIPT_MAX_BYTES) { setError("That file is too large. Receipts can be up to 5 MB."); e.target.value = ""; setFile(null); return; }
    setFile(f);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!who || !info || !chosen) return;
    setError("");
    if (chosen.needsReceipt && !file) { setError("Upload a screenshot of your payment receipt."); errRef.current?.focus(); return; }
    setBusy(true);
    try {
      const form = new FormData();
      form.append("number", who.number); form.append("phone", who.phone); form.append("methodId", chosen.id);
      if (file) form.append("receipt", file);
      const r = await api<{ method: { kind: string; name: string } }>("/api/orders/pay", { method: "POST", body: form });
      saveThanks({ number: info.order.number, totalCentavos: info.order.totalCentavos, method: r.method });
      nav("/thank-you");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
      setTimeout(() => errRef.current?.focus(), 0);
    }
  }

  async function find(e: React.FormEvent) { e.preventDefault(); setLoadErr(""); savePay(lookup); setWho({ ...lookup }); }

  return (
    <>
      <Seo title="Payment" description="Pay for your Omnia order." path="/payment" noindex />
      <PageHeader title="Complete your payment." trail={[{ label: "Payment" }]}>Choose how you would like to pay. Your order is confirmed once we have checked your payment.</PageHeader>
      <section className="bg-white"><div className="container-x py-10 md:py-14">
        {who === undefined ? <p aria-live="polite">Loading...</p> : !who ? (
          <form onSubmit={find} className="max-w-md space-y-5">
            <p className="text-charcoal/85">Enter your order number and the mobile number you used when ordering to pay for your order.</p>
            <label className="block"><span className="field-label">Order number</span><input className="input" required value={lookup.number} onChange={(e) => setLookup({ ...lookup, number: e.target.value })} placeholder="OB-261218-ABCD" autoComplete="off" maxLength={24} /></label>
            <label className="block"><span className="field-label">Mobile number</span><input className="input" required type="tel" inputMode="tel" value={lookup.phone} onChange={(e) => setLookup({ ...lookup, phone: e.target.value })} placeholder="0917 123 4567" autoComplete="tel" maxLength={24} /></label>
            <div aria-live="polite">{loadErr && <p role="alert" className="rounded-brand border border-charcoal bg-off-white p-4 font-medium">{loadErr}</p>}</div>
            <Button type="submit">Find my order</Button>
          </form>
        ) : !info ? <p aria-live="polite">Loading your order...</p> : !info.order.open ? (
          <div className="max-w-xl">
            <p className="lead">{info.order.paymentStatus === "confirmed" ? "Your payment is confirmed. Nothing more is needed." : "This order no longer needs a payment."}</p>
            <div className="mt-6 flex flex-wrap gap-3"><Button to="/track-order">Track your order</Button><Button to="/products" variant="outline">Continue shopping</Button></div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-7">
              {info.order.paymentStatus === "submitted" && (
                <p className="rounded-brand border border-emerald bg-pale-green p-4">We already received a payment for this order{info.order.method ? ` (${info.order.method.name})` : ""}. You can send a new receipt below if it needs correcting.</p>
              )}
              <fieldset>
                <legend className="text-3xl">1. Choose how to pay</legend>
                {info.methods.length === 0 ? (
                  <p className="mt-5 rounded-brand border border-silver bg-off-white p-5">Payment details are not available online right now. Your order has been received and our team will contact you with payment instructions.</p>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {info.methods.map((m) => (
                      <li key={m.id}>
                        <label className={`flex min-h-14 cursor-pointer items-center gap-4 rounded-brand border p-4 ${method === m.id ? "border-emerald bg-pale-green" : "border-charcoal/60 hover:border-emerald"}`}>
                          <input type="radio" name="method" className="size-5 accent-emerald" checked={method === m.id} onChange={() => { setMethod(m.id); setError(""); }} />
                          <span className="font-medium">{m.name}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </fieldset>

              {chosen && chosen.needsReceipt && (<>
                <fieldset aria-live="polite">
                  <legend className="text-3xl">2. Send your payment</legend>
                  <p className="mt-5">Send exactly <span className="price text-2xl">{formatPHP(info.order.totalCentavos)}</span> using the details below, then upload your receipt.</p>
                  <div className="mt-5 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-start">
                    <dl className="rounded-brand border border-silver px-4">
                      {chosen.kind === "bank" && chosen.bankName && <CopyField label="Bank" value={chosen.bankName} />}
                      <CopyField label="Account name" value={chosen.accountName} />
                      <CopyField label={chosen.kind === "bank" ? "Account number" : "Mobile number"} value={chosen.accountNumber} />
                      <CopyField label="Amount due" value={formatPHP(info.order.totalCentavos)} />
                      <CopyField label="Reference (your order number)" value={info.order.number} />
                    </dl>
                    {chosen.qrUrl && (
                      <figure className="mx-auto w-full max-w-[14rem]">
                        <img src={chosen.qrUrl} alt={`${chosen.name} QR code for ${chosen.accountName}`} width="224" height="224" className="w-full rounded-brand border border-silver bg-white p-2" />
                        <figcaption className="mt-2 text-center text-sm text-charcoal/80">Scan to pay with {chosen.name}</figcaption>
                      </figure>
                    )}
                  </div>
                  {chosen.instructions && <p className="mt-5 whitespace-pre-line text-[0.9375rem] text-charcoal/85">{chosen.instructions}</p>}
                </fieldset>
                <fieldset>
                  <legend className="text-3xl">3. Upload your receipt</legend>
                  <label className="mt-5 block"><span className="field-label">Screenshot of your payment receipt (required)</span>
                    <input className="input !h-auto py-3" type="file" accept={RECEIPT_ACCEPT} onChange={pick} required />
                    <span className="mt-1 block text-sm text-charcoal/75">JPG, PNG or WebP, up to 5 MB. Make sure the amount and reference number are visible.</span>
                  </label>
                  {preview && <img src={preview} alt="Preview of your receipt" className="mt-4 max-h-72 rounded-brand border border-silver" />}
                </fieldset>
              </>)}

              {chosen && !chosen.needsReceipt && (
                <fieldset aria-live="polite">
                  <legend className="text-3xl">2. Cash on delivery</legend>
                  <p className="mt-5">Pay <span className="price text-2xl">{formatPHP(info.order.totalCentavos)}</span> in cash when your order is delivered. Please have the exact amount ready.</p>
                  {chosen.instructions && <p className="mt-4 whitespace-pre-line text-[0.9375rem] text-charcoal/85">{chosen.instructions}</p>}
                </fieldset>
              )}

              <div ref={errRef} tabIndex={-1} role="alert" className="outline-none">{error && <p className="rounded-brand border border-charcoal bg-off-white p-4 font-medium">{error}</p>}</div>
              {info.methods.length > 0 ? (
                <div><Button type="submit" disabled={busy || !chosen}>{busy ? "Submitting..." : chosen && !chosen.needsReceipt ? "Confirm cash on delivery" : "Submit payment"}</Button></div>
              ) : (
                <div><Button to="/track-order">Track your order</Button></div>
              )}
            </div>

            <aside className="h-fit rounded-brand border border-emerald p-6 lg:sticky lg:top-28 lg:col-span-5">
              <h2 className="text-3xl">Your order</h2>
              <dl className="mt-5 space-y-3">
                <div className="flex justify-between gap-4"><dt>Order number</dt><dd className="font-medium">{info.order.number}</dd></div>
                <div className="flex items-baseline justify-between gap-4 border-t border-silver pt-3"><dt className="font-medium">Amount due</dt><dd className="price text-3xl">{formatPHP(info.order.totalCentavos)}</dd></div>
              </dl>
              <p className="mt-5 text-sm text-charcoal/80">Keep your order number. You can use it with your mobile number to track your order.</p>
            </aside>
          </form>
        )}
      </div></section>
    </>
  );
}
