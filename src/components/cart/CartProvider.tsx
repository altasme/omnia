import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { listProducts } from "../../data/catalog";
import type { Product } from "../../data/types";
import { addLine, priceLines, reconcile, removeLine, setLineQty, subtotal, type CartLine, type PricedLine } from "../../lib/cart";
import { track } from "../../lib/analytics";

const KEY = "omnia.cart.v1"; // stores product ids and quantities only. Never personal data.

type Ctx = {
  ready: boolean; lines: PricedLine[]; count: number; subtotalCentavos: number;
  add: (p: Product, qty?: number) => void; setQty: (id: string, q: number) => void; remove: (id: string) => void; clear: () => void;
  bagOpen: boolean; setBagOpen: (o: boolean) => void;
};
const CartCtx = createContext<Ctx | null>(null);
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("useCart outside CartProvider"); return c; };

export function CartProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  // Load after mount so prerendered HTML and first client render match.
  useEffect(() => {
    let live = true;
    listProducts().then((all) => {
      if (!live) return;
      let stored: unknown = [];
      try { stored = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { /* corrupt storage is ignored */ }
      setCatalog(all);
      setRaw(reconcile(stored, all));
      setReady(true);
    });
    return () => { live = false; };
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(raw)); } catch { /* storage unavailable */ } }, [raw, ready]);

  const add = useCallback((p: Product, qty = 1) => { setRaw((l) => addLine(l, p.id, qty)); setBagOpen(true); track("add_to_bag", { product: p.id }); }, []);
  const setQty = useCallback((id: string, q: number) => setRaw((l) => setLineQty(l, id, q)), []);
  const remove = useCallback((id: string) => setRaw((l) => removeLine(l, id)), []);
  const clear = useCallback(() => setRaw([]), []);

  const value = useMemo<Ctx>(() => {
    const lines = priceLines(raw, catalog);
    return { ready, lines, count: lines.reduce((n, l) => n + l.qty, 0), subtotalCentavos: subtotal(lines), add, setQty, remove, clear, bagOpen, setBagOpen };
  }, [raw, catalog, ready, add, setQty, remove, clear, bagOpen]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
