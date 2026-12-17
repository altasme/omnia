import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../components/cart/CartProvider";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Placeholder } from "../components/ui/Placeholder";
import { formatPHP } from "../lib/money";

export function Component() {
  const { lines, subtotalCentavos, setQty, remove, ready } = useCart();
  return (
    <>
      <Seo title="Your bag" description="Review the items in your bag." path="/cart" noindex />
      <PageHero eyebrow="YOUR BAG" title="Your Bag." tone="white" compact />
      <section className="bg-white">
        <div className="container-x pb-20">
          {!ready ? <p className="py-10 text-charcoal/80" aria-live="polite">Loading your bag...</p> : lines.length === 0 ? (
            <EmptyState title="Your bag is empty."><Button to="/products">EXPLORE COLLECTION</Button></EmptyState>
          ) : (
            <div className="grid gap-12 lg:grid-cols-12">
              <ul className="divide-y divide-silver border-y border-silver lg:col-span-8">
                {lines.map(({ product: p, qty, lineCentavos }) => (
                  <li key={p.id} className="grid grid-cols-[88px_1fr] gap-4 py-6 sm:grid-cols-[112px_1fr_auto]">
                    <Link to={`/products/${p.slug}`} className="block overflow-hidden rounded-brand">
                      {p.images[0] ? <img src={p.images[0].url} alt={p.images[0].alt} width={112} height={140} className="aspect-[4/5] w-full object-cover" /> : <Placeholder name="" className="!px-1" />}
                    </Link>
                    <div>
                      <Link to={`/products/${p.slug}`} className="font-serif text-2xl text-emerald hover:text-forest">{p.name}</Link>
                      <p className="mt-1 text-sm text-charcoal/80">{formatPHP(p.priceCentavos as number)} each</p>
                      <div className="mt-4 flex items-center gap-4">
                        <div className="inline-flex items-center rounded-brand border border-charcoal/60" role="group" aria-label={`Quantity for ${p.name}`}>
                          <button type="button" className="grid size-11 place-items-center" aria-label="Decrease quantity" onClick={() => setQty(p.id, qty - 1)} disabled={qty <= 1}><Minus size={16} /></button>
                          <span className="min-w-8 text-center font-medium" aria-live="polite">{qty}</span>
                          <button type="button" className="grid size-11 place-items-center" aria-label="Increase quantity" onClick={() => setQty(p.id, qty + 1)}><Plus size={16} /></button>
                        </div>
                        <button type="button" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-forest underline underline-offset-4" onClick={() => remove(p.id)}><Trash2 size={15} /> Remove</button>
                      </div>
                    </div>
                    <p className="col-start-2 font-serif text-2xl text-emerald sm:col-start-3">{formatPHP(lineCentavos)}</p>
                  </li>
                ))}
              </ul>
              <aside className="h-fit rounded-brand bg-pale-green p-6 lg:col-span-4">
                <h2 className="text-3xl">Summary</h2>
                <dl className="mt-6 flex items-baseline justify-between"><dt className="font-medium">Estimated total</dt><dd className="font-serif text-3xl text-emerald">{formatPHP(subtotalCentavos)}</dd></dl>
                <p className="mt-3 text-sm text-charcoal/85">Delivery and the final amount are confirmed by Omnia after you send your order request. No payment is taken on this site.</p>
                <Button to="/checkout" className="mt-6 w-full">CHECKOUT</Button>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
