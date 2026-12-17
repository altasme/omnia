import { PRODUCTS } from "virtual:catalog";
import { FEATURES } from "../config/features";
import type { Product, SortKey } from "./types";
import { searchProducts } from "../lib/search";

// Catalog reads. At build time and in prerendered HTML the catalog is `virtual:catalog` (already filtered by
// plugins/eligible-catalog.ts). In the browser it is /api/catalog, which the Worker filters with the SAME eligibility
// rules, so a product failing any gate never reaches the page. Every function stays async, as the spec requires.
const LIVE = FEATURES.catalogSource === "database" && typeof window !== "undefined";
let cache: { at: number; data: Product[] } | null = null;

async function all(): Promise<Product[]> {
  if (!LIVE) return PRODUCTS;
  if (cache && Date.now() - cache.at < 10_000) return cache.data;
  try {
    const res = await fetch("/api/catalog");
    if (!res.ok) throw new Error(String(res.status));
    const data = ((await res.json()) as { products: Product[] }).products;
    cache = { at: Date.now(), data };
    return data;
  } catch {
    return cache?.data ?? PRODUCTS;
  }
}

export async function listProducts(opts: { q?: string; category?: string; sort?: SortKey } = {}): Promise<Product[]> {
  return searchProducts(await all(), opts);
}
export async function getProduct(slug: string): Promise<Product | null> {
  return (await all()).find((p) => p.slug === slug) ?? null;
}
export async function getFeatured(limit = 4): Promise<Product[]> {
  const list = await all();
  const featured = list.filter((p) => p.featured);
  return (featured.length ? featured : list).slice(0, limit);
}
export async function getRelated(product: Product, limit = 3): Promise<Product[]> {
  const list = await all();
  const same = list.filter((p) => p.id !== product.id && p.category && p.category === product.category);
  const rest = list.filter((p) => p.id !== product.id && !same.includes(p));
  return [...same, ...rest].slice(0, limit);
}
export async function getCategories(): Promise<string[]> {
  return [...new Set((await all()).map((p) => p.category).filter((c): c is string => !!c))].sort();
}
export async function getAllSlugs(): Promise<string[]> {
  return PRODUCTS.map((p) => p.slug); // build time only: prerender whatever the static catalog holds
}
export async function getVerifiedDocuments(): Promise<{ product: string; slug: string; title: string; url: string }[]> {
  return (await all()).flatMap((p) => p.documentation.filter((d) => d.verified).map((d) => ({ product: p.name, slug: p.slug, title: d.title, url: d.url })));
}
export const invalidateCatalog = () => { cache = null; };
