import { PRODUCTS } from "virtual:catalog";
import type { Product, SortKey } from "./types";
import { searchProducts } from "../lib/search";

// Catalog reads. `virtual:catalog` already contains ONLY eligible records (filtered at build time by
// plugins/eligible-catalog.ts), so nothing here can leak an ineligible product.
// Every function is async from day one: a database source (VISTA) replaces this file with no component changes.
// In any upgrade the eligibility filter MUST also run server-side.

export async function listProducts(opts: { q?: string; category?: string; sort?: SortKey } = {}): Promise<Product[]> {
  return searchProducts(PRODUCTS, opts);
}
export async function getProduct(slug: string): Promise<Product | null> {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}
export async function getFeatured(limit = 4): Promise<Product[]> {
  const featured = PRODUCTS.filter((p) => p.featured);
  return (featured.length ? featured : PRODUCTS).slice(0, limit);
}
export async function getRelated(product: Product, limit = 3): Promise<Product[]> {
  const same = PRODUCTS.filter((p) => p.id !== product.id && p.category && p.category === product.category);
  const rest = PRODUCTS.filter((p) => p.id !== product.id && !same.includes(p));
  return [...same, ...rest].slice(0, limit);
}
export async function getCategories(): Promise<string[]> {
  return [...new Set(PRODUCTS.map((p) => p.category).filter((c): c is string => !!c))].sort();
}
export async function getAllSlugs(): Promise<string[]> {
  return PRODUCTS.map((p) => p.slug);
}
export async function getVerifiedDocuments(): Promise<{ product: string; slug: string; title: string; url: string }[]> {
  return PRODUCTS.flatMap((p) => p.documentation.filter((d) => d.verified).map((d) => ({ product: p.name, slug: p.slug, title: d.title, url: d.url })));
}
