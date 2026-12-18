// Upgrade slots (spec section 8). Commerce is ON by decision of the project lead (see HANDOVER section 9).
import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { FEATURES } from "../../config/features";
import type { Product } from "../../data/types";
import { isPurchasable } from "../../lib/cart";
import { useCart } from "../cart/CartProvider";
import { Button } from "./Button";

export const AccountSlot = () => (FEATURES.accounts ? null : null);

export function BagSlot() {
  const { count, setBagOpen } = useCart();
  if (!FEATURES.commerce) return null;
  return (
    <button type="button" onClick={() => setBagOpen(true)} aria-label={count ? `Open cart, ${count} item${count === 1 ? "" : "s"}` : "Open cart, empty"} className="relative inline-flex min-h-12 items-center gap-2 px-2 font-medium text-emerald">
      <ShoppingCart size={22} strokeWidth={1.6} />
      <span className="hidden lg:inline">Cart</span>
      {count > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-emerald px-1 text-[0.6875rem] font-semibold leading-5 text-white lg:static absolute right-0 top-1.5">{count}</span>}
    </button>
  );
}

export function AddToBag({ product, qty = 1, full, variant = "primary" }: { product: Product; qty?: number; full?: boolean; variant?: "primary" | "outline" }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <Button variant={variant} className={full ? "w-full" : ""} onClick={() => { add(product, qty); setDone(true); setTimeout(() => setDone(false), 1600); }} aria-live="polite">
      {done ? <><Check size={18} /> Added</> : <><ShoppingCart size={18} /> Add to cart</>}
    </Button>
  );
}

export const CardActionSlot = ({ product }: { product: Product }) => (FEATURES.commerce && isPurchasable(product) ? <div className="mt-4"><AddToBag product={product} full variant="outline" /></div> : null);
export const PurchaseSlot = (_: { product: Product }) => null; // the product page renders its own quantity and buy box
