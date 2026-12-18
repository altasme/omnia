import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../components/cart/CartProvider";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { api } from "../lib/api";
import { track } from "../lib/analytics";
import { formatPHP } from "../lib/money";
import { REGIONS } from "../data/regions";
import { savePay } from "../lib/payState";

type Option = { id: string; name: string; note: string | null; feeCentavos: number; eta: string | null };
const EMPTY = { name: "", phone: "", email: "", region: "", province: "", city: "", barangay: "", street: "", postal: "", notes: "", hp: "" };

// A real order form. The Worker prices the order from the database, so the totals shown here are only a preview.
// After the order is placed the customer goes to the payment screen to choose how to pay and upload a receipt.
export function Component() {
  const { lines, subtotalCentavos, ready, clear } = useCart();
  const nav = useNavigate();
  const [f, setF] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [options, setOptions] = useState<Option[] | null>(null);
  const [provider, setProvider] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errRef = useRef<HTMLDivElement>(null);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  useEffect(() => { if (ready && lines.length) track("begin_checkout"); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    setProvider(""); setOptions(null);
    if (!f.region) return;
    let on = true;
    api<{ options: Option[] }>(`/api/delivery?region=${encodeURIComponent(f.region)}`).then((d) => { if (on) { setOptions(d.options); if (d.options.length === 1) setProvider(d.options[0].id); } }).catch(() => on && setOptions([]));
    return () => { on = false; };
  }, [f.region]);

  const chosen = options?.find((o) => o.id === provider);
  const fee = chosen?.feeCentavos ?? null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!provider) { setError("Choose a delivery option."); errRef.current?.focus(); return; }
    setBusy(true);
    try {
      const r = await api<{ number: string; totalCentavos: number }>("/api/orders", { method: "POST", json: {
        name: f.name, phone: f.phone, email: f.email, notes: f.notes, hp: f.hp, consent, providerId: provider,
        address: { region: f.region, province: f.province, city: f.city, barangay: f.barangay, street: f.street, postal: f.postal },
        items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
      } });
      track("purchase_request");
      clear();
      savePay({ number: r.number, phone: f.phone });
      nav("/payment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
      setTimeout(() => errRef.current?.focus(), 0);
    }
  }

  const text = (k: keyof typeof EMPTY, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block"><span className="field-label">{label}</span><input className="input" value={f[k]} onChange={set(k)} {...extra} /></label>
  );

  return (
    <>
      <Seo title="Checkout" description="Place your order with Omnia." path="/checkout" noindex />
      <PageHeader title="Place your order." trail={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]} />
      <section className="bg-white">
        <div className="container-x py-10 md:py-14">
          {!ready ? <p className="py-10" aria-live="polite">Loading...</p> : lines.length === 0 ? (
            <EmptyState title="Your cart is empty."><Button to="/products">Shop the collection</Button></EmptyState>
          ) : (
            <form onSubmit={submit} className="grid gap-12 lg:grid-cols-12" noValidate={false}>
              <div className="space-y-12 lg:col-span-7">
                <fieldset>
                  <legend className="text-3xl">1. Your details</legend>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">{text("name", "Full name", { required: true, autoComplete: "name", maxLength: 100 })}</div>
                    {text("phone", "Mobile number", { required: true, type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "09XX XXX XXXX", maxLength: 24 })}
                    {text("email", "Email (optional)", { type: "email", autoComplete: "email", maxLength: 120 })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-3xl">2. Delivery address</legend>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2"><span className="field-label">Region</span>
                      <select className="input" required value={f.region} onChange={set("region")} autoComplete="address-level1">
                        <option value="">Choose your region</option>{REGIONS.map((r) => <option key={r.code} value={r.code}>{r.label}</option>)}
                      </select></label>
                    {text("province", "Province", { required: true, autoComplete: "address-level2", maxLength: 80 })}
                    {text("city", "City or municipality", { required: true, autoComplete: "address-level3", maxLength: 80 })}
                    {text("barangay", "Barangay", { required: true, maxLength: 80 })}
                    {text("postal", "Postal code (optional)", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 10 })}
                    <div className="sm:col-span-2">{text("street", "Street, building and house number", { required: true, autoComplete: "street-address", maxLength: 160 })}</div>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-3xl">3. Delivery option</legend>
                  <div className="mt-5" aria-live="polite">
                    {!f.region ? <p className="text-charcoal/80">Choose your region to see delivery options and fees.</p>
                      : options === null ? <p className="text-charcoal/80">Checking delivery options...</p>
                      : options.length === 0 ? <p className="rounded-brand border border-silver bg-off-white p-5">We do not deliver to this region yet. Please contact us and we will see what we can arrange.</p>
                      : (
                        <ul className="space-y-3">
                          {options.map((o) => (
                            <li key={o.id}>
                              <label className={`flex min-h-14 cursor-pointer items-start gap-4 rounded-brand border p-4 ${provider === o.id ? "border-emerald bg-pale-green" : "border-charcoal/60 hover:border-emerald"}`}>
                                <input type="radio" name="provider" className="mt-1 size-5 accent-emerald" checked={provider === o.id} onChange={() => setProvider(o.id)} />
                                <span className="flex-1"><span className="block font-medium">{o.name}</span>
                                  {(o.eta || o.note) && <span className="block text-sm text-charcoal/80">{[o.eta, o.note].filter(Boolean).join(". ")}</span>}</span>
                                <span className="price text-xl">{formatPHP(o.feeCentavos)}</span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      )}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-3xl">4. Notes and confirmation</legend>
                  <label className="mt-5 block"><span className="field-label">Notes for the seller (optional)</span>
                    <textarea className="input py-3" rows={3} value={f.notes} onChange={set("notes")} maxLength={500} placeholder="Delivery instructions, landmarks." /></label>
                  <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.hp} onChange={set("hp")} /></label></div>
                  <label className="mt-5 flex min-h-11 cursor-pointer items-start gap-3">
                    <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 accent-emerald" />
                    <span className="text-[0.9375rem]">I agree that Omnia may use my details to process and deliver this order, as described in the <Link to="/privacy" className="font-medium text-emerald underline underline-offset-4">Privacy Policy</Link>.</span>
                  </label>
                  <div ref={errRef} tabIndex={-1} role="alert" className="outline-none">{error && <p className="mt-5 rounded-brand border border-charcoal bg-off-white p-4 font-medium">{error}</p>}</div>
                  <div className="mt-6"><Button type="submit" disabled={busy || !consent} className="w-full sm:w-auto">{busy ? "Placing order..." : "Place order"}</Button></div>
                  <p className="mt-3 text-sm text-charcoal/80">Next, you choose how to pay and upload your receipt. Your order is confirmed once we have checked your payment.</p>
                </fieldset>
              </div>

              <aside className="h-fit rounded-brand border border-emerald p-6 lg:sticky lg:top-28 lg:col-span-5">
                <h2 className="text-3xl">Order summary</h2>
                <ul className="mt-5 divide-y divide-silver">
                  {lines.map(({ product: p, qty, lineCentavos }) => <li key={p.id} className="flex justify-between gap-4 py-3"><span>{qty} x {p.name}</span><span>{formatPHP(lineCentavos)}</span></li>)}
                </ul>
                <dl className="mt-4 space-y-2 border-t border-charcoal/30 pt-4">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPHP(subtotalCentavos)}</dd></div>
                  <div className="flex justify-between"><dt>Delivery</dt><dd>{fee == null ? "Choose a region" : formatPHP(fee)}</dd></div>
                  <div className="flex items-baseline justify-between border-t border-silver pt-3"><dt className="font-medium">Total</dt><dd className="price text-3xl">{formatPHP(subtotalCentavos + (fee ?? 0))}</dd></div>
                </dl>
                <div className="mt-5"><Link to="/cart" className="inline-flex min-h-11 items-center text-sm font-medium text-forest underline underline-offset-4">Edit cart</Link></div>
              </aside>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
