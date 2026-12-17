import type { Product, SortKey } from "../data/types";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export function searchProducts(all: Product[], { q = "", category = "", sort = "featured" }: { q?: string; category?: string; sort?: SortKey }): Product[] {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  let out = all.filter((p) => {
    if (category && p.category !== category) return false;
    if (!terms.length) return true;
    const hay = norm([p.name, p.category ?? "", p.shortDescription].join(" "));
    return terms.every((t) => hay.includes(t));
  });
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name);
  const price = (p: Product) => p.priceCentavos ?? Number.POSITIVE_INFINITY;
  switch (sort) {
    case "name-asc": out = [...out].sort(byName); break;
    case "name-desc": out = [...out].sort((a, b) => byName(b, a)); break;
    case "price-asc": out = [...out].sort((a, b) => price(a) - price(b)); break;
    case "price-desc": out = [...out].sort((a, b) => (price(b) === Infinity ? -1 : price(a) === Infinity ? 1 : price(b) - price(a))); break;
    default: out = [...out].sort((a, b) => Number(b.featured) - Number(a.featured));
  }
  return out;
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "name-asc", label: "Name, A to Z" },
  { value: "name-desc", label: "Name, Z to A" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];
export const isSortKey = (v: string | null): v is SortKey => SORT_OPTIONS.some((o) => o.value === v);
