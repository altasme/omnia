import { useSearchParams } from "react-router-dom";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";
import { formatPHP } from "../lib/money";
import { getChannels } from "../lib/cta";

// Shows only the order number and total. No personal details are ever put in the address bar.
export function Component() {
  const [p] = useSearchParams();
  const no = (p.get("no") ?? "").replace(/[^A-Z0-9-]/gi, "").slice(0, 24);
  const total = Number(p.get("total"));
  const channels = getChannels(no ? `Hello Omnia, my order number is ${no}.` : undefined).filter((c) => c.id !== "facebook" && c.id !== "instagram");
  return (
    <>
      <Seo title="Order received" description="Your order has been received." path="/order-received" noindex />
      <PageHeader title="Thank you. We received your order." trail={[{ label: "Order received" }]} />
      <section className="bg-white"><div className="container-x grid gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-7">
          {no ? <p className="lead">Your order number is <strong className="font-display text-3xl text-emerald">{no}</strong>. Please keep it for any questions about your order.</p> : <p className="lead">Your order was received.</p>}
          {Number.isInteger(total) && total > 0 && <p className="mt-3">Order total: <span className="price text-2xl">{formatPHP(total)}</span></p>}
          <h2 className="mt-10 text-3xl">What happens next</h2>
          <ol className="mt-4 space-y-3 text-[1.0625rem]">
            <li>Omnia reviews your order and contacts you using the mobile number you gave to confirm availability and the final total, and to arrange payment.</li>
            <li>When your order is shipped out, you are given a tracking number.</li>
          </ol>
          <p className="mt-6 text-sm text-charcoal/80">No payment was taken on this website.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/products">Continue shopping</Button>
            <Button to="/track-order" variant="outline">Track your order</Button>
            {channels.map((c) => <Button key={c.id} href={c.href} external={c.external} variant="outline">{c.label}</Button>)}
          </div>
        </div>
      </div></section>
    </>
  );
}
