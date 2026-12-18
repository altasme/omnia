import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { formatPHP } from "../../lib/money";
import { Button } from "../ui/Button";
import { Placeholder } from "../ui/Placeholder";
import { Stepper } from "../ui/Stepper";
import { useCart } from "./CartProvider";

// Slide-over bag. Opens when something is added, and from the header bag button. Focus is trapped by Radix.
export function MiniBag() {
  const { bagOpen, setBagOpen, lines, count, subtotalCentavos, setQty, remove } = useCart();
  return (
    <Dialog.Root open={bagOpen} onOpenChange={setBagOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-50 bg-charcoal/50" />
        <Dialog.Content aria-describedby={undefined} className="drawer fixed inset-y-0 right-0 z-50 flex w-full max-w-[26rem] flex-col bg-white shadow-[-12px_0_32px_-12px_rgba(32,43,41,0.35)]">
          <div className="flex items-center justify-between border-b border-silver px-5 py-4">
            <Dialog.Title className="font-display text-2xl text-emerald">Your cart{count ? ` (${count})` : ""}</Dialog.Title>
            <Dialog.Close className="grid size-11 place-items-center text-emerald" aria-label="Close cart"><X size={22} /></Dialog.Close>
          </div>
          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-5 px-6">
              <p className="font-display text-3xl text-emerald">Your cart is empty.</p>
              <Button to="/products" onClick={() => setBagOpen(false)}>Shop the collection</Button>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-silver overflow-y-auto px-5">
                {lines.map(({ product: p, qty, lineCentavos }) => (
                  <li key={p.id} className="grid grid-cols-[72px_1fr] gap-4 py-5">
                    <div className="overflow-hidden rounded-brand">{p.images[0] ? <img src={p.images[0].url} alt={p.images[0].alt} width={72} height={90} className="aspect-[4/5] w-full object-cover" /> : <Placeholder name="" className="!px-0" />}</div>
                    <div>
                      <div className="flex justify-between gap-3"><Link to={`/products/${p.slug}`} onClick={() => setBagOpen(false)} className="font-medium text-emerald hover:text-forest">{p.name}</Link><span className="font-medium">{formatPHP(lineCentavos)}</span></div>
                      <p className="text-sm text-charcoal/80">{formatPHP(p.priceCentavos as number)} each</p>
                      <div className="mt-3 flex items-center gap-4"><Stepper value={qty} onChange={(n) => setQty(p.id, n)} label={`Quantity for ${p.name}`} />
                        <button type="button" className="min-h-11 text-sm font-medium text-forest underline underline-offset-4" onClick={() => remove(p.id)}>Remove</button></div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-silver bg-off-white px-5 py-5">
                <div className="flex items-baseline justify-between"><span className="font-medium">Estimated total</span><span className="price text-3xl">{formatPHP(subtotalCentavos)}</span></div>
                <p className="mt-2 text-sm text-charcoal/85">Delivery and the final amount are confirmed by Omnia. No payment is taken on this site.</p>
                <Button to="/checkout" className="mt-4 w-full" onClick={() => setBagOpen(false)}>Checkout</Button>
                <Link to="/cart" onClick={() => setBagOpen(false)} className="mt-1 flex min-h-11 items-center justify-center text-sm font-medium text-forest underline underline-offset-4">View full bag</Link>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
