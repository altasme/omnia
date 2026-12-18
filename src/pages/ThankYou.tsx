import { useEffect, useState } from "react";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";
import { formatPHP } from "../lib/money";
import { getChannels } from "../lib/cta";
import { clearPay, loadThanks, type Thanks } from "../lib/payState";

// Shown after the payment step. The order number comes from this browser tab only; nothing personal is in the address bar.
export function Component() {
  const [t, setT] = useState<Thanks | null>(null);
  useEffect(() => { setT(loadThanks()); clearPay(); }, []);
  const cod = t?.method?.kind === "cod";
  const channels = getChannels(t ? `Hello Omnia, my order number is ${t.number}.` : undefined).filter((c) => c.id !== "facebook" && c.id !== "instagram");
  const steps = [
    { h: "We check your payment", p: cod ? "Our team reviews your order and confirms it with you." : "Our team checks your receipt and confirms your order." },
    { h: "We prepare your order", p: "Once confirmed, your order moves to Processing while we get it ready." },
    { h: "It ships out", p: "When your order leaves us, it is marked Shipped out and a tracking number is added." },
    { h: "It arrives", p: cod && t ? `Please have ${formatPHP(t.totalCentavos)} in cash ready for the courier.` : "Your order is marked Completed once it has been delivered." },
  ];
  return (
    <>
      <Seo title="Thank you" description="Thank you for your Omnia order." path="/thank-you" noindex />
      <PageHeader title="Thank you. Your order is in." trail={[{ label: "Thank you" }]} />
      <section className="bg-white"><div className="container-x py-12 lg:py-16"><div className="max-w-3xl">
        {t ? (<>
          <p className="lead">Your order number is <strong className="font-display text-3xl text-emerald">{t.number}</strong>. Please keep it for any questions about your order.</p>
          <p className="mt-3">{cod ? "Amount to pay on delivery" : "Order total"}: <span className="price text-2xl">{formatPHP(t.totalCentavos)}</span>{t.method && <span className="text-charcoal/80"> · {t.method.name}</span>}</p>
        </>) : <p className="lead">Thank you for your order. We have it, and our team will take it from here.</p>}
        <h2 className="mt-10 text-3xl">What happens next</h2>
        <ol className="mt-5 space-y-5">
          {steps.map((s, i) => (
            <li key={s.h} className="flex gap-4">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald text-sm font-semibold text-white">{i + 1}</span>
              <div><p className="font-medium">{s.h}</p><p className="text-charcoal/85">{s.p}</p></div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-charcoal/85">You can follow each step any time on the Track your order page, using your order number and mobile number.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/track-order">Track your order</Button>
          <Button to="/products" variant="outline">Continue shopping</Button>
          {channels.map((c) => <Button key={c.id} href={c.href} external={c.external} variant="outline">{c.label}</Button>)}
        </div>
      </div></div></section>
    </>
  );
}
