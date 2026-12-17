import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Globe, Mail, MessageCircle, MessagesSquare, Phone } from "lucide-react";
import { useCart } from "../components/cart/CartProvider";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { buildOrderMessage, type Customer } from "../lib/cart";
import { getChannels } from "../lib/cta";
import { track } from "../lib/analytics";
import { formatPHP } from "../lib/money";
import type { ChannelId } from "../data/types";

const ICONS: Record<ChannelId, typeof Mail> = { messenger: MessageCircle, whatsapp: MessagesSquare, phone: Phone, email: Mail, facebook: Globe };
const field = "min-h-12 w-full rounded-brand border border-charcoal/60 bg-white px-4 text-base placeholder:text-charcoal/60";

// Order by message: the summary is composed in the browser and handed to the customer's own channel.
// Nothing typed here is stored or sent by this site. A backend order API replaces this page's send step later (docs/BACKEND_READINESS.md).
export function Component() {
  const { lines, subtotalCentavos, ready, clear } = useCart();
  const [c, setC] = useState<Customer>({ name: "", area: "", notes: "" });
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (ready && lines.length) track("begin_checkout"); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const message = useMemo(() => buildOrderMessage(lines, c), [lines, c]);
  const channels = getChannels(message).filter((x) => x.id !== "facebook");
  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setC({ ...c, [k]: e.target.value });

  return (
    <>
      <Seo title="Checkout" description="Send your order request to Omnia." path="/checkout" noindex />
      <PageHero eyebrow="CHECKOUT" title="Send your order." tone="white" compact />
      <section className="bg-white">
        <div className="container-x pb-20">
          {!ready ? <p className="py-10" aria-live="polite">Loading...</p> : lines.length === 0 ? (
            <EmptyState title="Your bag is empty."><Button to="/products">EXPLORE COLLECTION</Button></EmptyState>
          ) : (
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="space-y-10 lg:col-span-7">
                <div>
                  <h2 className="text-3xl">1. Your details <span className="text-lg text-charcoal/70">(optional)</span></h2>
                  <p className="mt-2 text-sm text-charcoal/85">These are only added to your message. This site does not store or send them.</p>
                  <div className="mt-5 grid gap-4">
                    <label className="block text-sm font-medium">Name<input className={`${field} mt-1.5`} value={c.name} onChange={set("name")} autoComplete="name" /></label>
                    <label className="block text-sm font-medium">Delivery area<input className={`${field} mt-1.5`} value={c.area} onChange={set("area")} placeholder="City or barangay" autoComplete="address-level2" /></label>
                    <label className="block text-sm font-medium">Notes<textarea className={`${field} mt-1.5 py-3`} rows={3} value={c.notes} onChange={set("notes")} placeholder="Please do not include medical details" /></label>
                  </div>
                </div>
                <div>
                  <h2 className="text-3xl">2. Send your request</h2>
                  <p className="mt-2 text-sm text-charcoal/85">Choose a channel. Your order summary is filled in for you. Omnia confirms availability, the final amount, and delivery.</p>
                  {channels.length === 0 ? (
                    <div className="mt-5 rounded-brand bg-pale-green p-5">Contact channels are not set up yet, so orders cannot be sent. Please check back soon.</div>
                  ) : (
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {channels.map((ch) => { const Icon = ICONS[ch.id]; return (
                        <li key={ch.id}><Button href={ch.href} external={ch.external} className="w-full justify-start" onClick={() => track("order_message_click", { channel: ch.id })}><Icon size={18} strokeWidth={1.5} /> {ch.label}</Button></li>
                      ); })}
                    </ul>
                  )}
                  <div className="mt-3">
                    <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ } }} aria-live="polite">
                      {copied ? <><Check size={18} /> Copied</> : <><Copy size={18} /> Copy order summary</>}
                    </Button>
                    <p className="mt-2 text-sm text-charcoal/80">Messenger cannot prefill text, so copy the summary and paste it into the chat.</p>
                  </div>
                </div>
              </div>
              <aside className="h-fit rounded-brand bg-pale-green p-6 lg:col-span-5">
                <h2 className="text-3xl">Order summary</h2>
                <ul className="mt-5 divide-y divide-silver">
                  {lines.map(({ product: p, qty, lineCentavos }) => <li key={p.id} className="flex justify-between gap-4 py-3"><span>{qty} x {p.name}</span><span>{formatPHP(lineCentavos)}</span></li>)}
                </ul>
                <dl className="mt-4 flex items-baseline justify-between border-t border-charcoal/30 pt-4"><dt className="font-medium">Estimated total</dt><dd className="font-serif text-3xl text-emerald">{formatPHP(subtotalCentavos)}</dd></dl>
                <p className="mt-3 text-sm text-charcoal/85">No payment is taken on this site.</p>
                <div className="mt-5 flex flex-wrap gap-x-6"><Link to="/cart" className="inline-flex min-h-11 items-center text-sm font-medium text-forest underline underline-offset-4">Edit bag</Link>
                  <button type="button" className="inline-flex min-h-11 items-center text-sm font-medium text-forest underline underline-offset-4" onClick={clear}>Clear bag</button></div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
