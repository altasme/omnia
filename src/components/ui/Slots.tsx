// Upgrade slots (spec section 8). Commerce is ON by decision of the project lead (see HANDOVER section 9).
// Each slot renders nothing unless FEATURES.commerce / accounts is true and the product is purchasable.
import { Link } from "react-router-dom";
import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { FEATURES } from "../../config/features";
import type { Product } from "../../data/types";
import { isPurchasable } from "../../lib/cart";
import { useCart } from "../cart/CartProvider";
import { Button } from "./Button";

export const AccountSlot = () => (FEATURES.accounts ? null : null);

export function BagSlot() {
  const { count } = useCart();
  if (!FEATURES.commerce) return null;
  return (
    <Link to="/cart" aria-label={count ? `Bag, ${count} item${count === 1 ? "" : "s"}` : "Bag, empty"} className="relative grid size-12 place-items-center text-emerald">
      <ShoppingBag size={22} strokeWidth={1.5} />
      {count > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-5 place-items-center rounded-full bg-emerald px-1 text-[0.6875rem] font-semibold leading-5 text-white">{count}</span>}
    </Link>
  );
}

function AddToBag({ product, full }: { product: Product; full?: boolean }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <Button className={full ? "w-full" : ""} onClick={() => { add(product); setDone(true); setTimeout(() => setDone(false), 1800); }} aria-live="polite">
      {done ? <><Check size={18} /> Added</> : <><ShoppingBag size={18} /> Add to bag</>}
    </Button>
  );
}

export const CardActionSlot = ({ product }: { product: Product }) => (FEATURES.commerce && isPurchasable(product) ? <div className="mt-4"><AddToBag product={product} full /></div> : null);
export const PurchaseSlot = ({ product }: { product: Product }) => (FEATURES.commerce && isPurchasable(product) ? <AddToBag product={product} /> : null);
