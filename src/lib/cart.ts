import type { Product } from "../data/types";
import { formatPHP } from "./money";

// Pure cart logic. Money is integer centavos. Totals here are informational: the seller confirms the final amount.
export type CartLine = { id: string; qty: number };
export const MAX_QTY = 99;

export const isPurchasable = (p: Product) => p.inquiryApproved && Number.isInteger(p.priceCentavos) && (p.priceCentavos as number) > 0;

export function clampQty(n: number): number {
  return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, Math.trunc(n))) : 1;
}
export function addLine(lines: CartLine[], id: string, qty = 1): CartLine[] {
  const hit = lines.find((l) => l.id === id);
  return hit ? lines.map((l) => (l.id === id ? { ...l, qty: clampQty(l.qty + qty) } : l)) : [...lines, { id, qty: clampQty(qty) }];
}
export const setLineQty = (lines: CartLine[], id: string, qty: number): CartLine[] => lines.map((l) => (l.id === id ? { ...l, qty: clampQty(qty) } : l));
export const removeLine = (lines: CartLine[], id: string): CartLine[] => lines.filter((l) => l.id !== id);

// Drops anything not in the eligible catalog or not purchasable. Stored carts can never resurrect an ineligible product.
export function reconcile(stored: unknown, catalog: Product[]): CartLine[] {
  if (!Array.isArray(stored)) return [];
  const byId = new Map(catalog.filter(isPurchasable).map((p) => [p.id, p]));
  const out: CartLine[] = [];
  for (const l of stored) {
    if (l && typeof l.id === "string" && byId.has(l.id) && !out.some((o) => o.id === l.id)) out.push({ id: l.id, qty: clampQty(Number(l.qty)) });
  }
  return out;
}

export type PricedLine = { product: Product; qty: number; lineCentavos: number };
export function priceLines(lines: CartLine[], catalog: Product[]): PricedLine[] {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  return lines.flatMap((l) => {
    const product = byId.get(l.id);
    return product && isPurchasable(product) ? [{ product, qty: l.qty, lineCentavos: (product.priceCentavos as number) * l.qty }] : [];
  });
}
export const subtotal = (lines: PricedLine[]) => lines.reduce((s, l) => s + l.lineCentavos, 0);

export type Customer = { name: string; area: string; notes: string };
export function buildOrderMessage(lines: PricedLine[], c: Customer): string {
  const rows = lines.map((l) => `- ${l.qty} x ${l.product.name} (${formatPHP(l.product.priceCentavos as number)} each) = ${formatPHP(l.lineCentavos)}`);
  return [
    "Hello Omnia, I would like to place an order:",
    ...rows,
    `Estimated total: ${formatPHP(subtotal(lines))} (to be confirmed by you)`,
    c.name.trim() && `Name: ${c.name.trim()}`,
    c.area.trim() && `Delivery area: ${c.area.trim()}`,
    c.notes.trim() && `Notes: ${c.notes.trim()}`,
  ].filter(Boolean).join("\n");
}
