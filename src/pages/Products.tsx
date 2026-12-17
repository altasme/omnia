import { useEffect, useMemo, useRef, useState } from "react";
import { useLoaderData, useLocation, useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { SEO } from "../data/content";
import { listProducts, getCategories } from "../data/catalog";
import type { Product, SortKey } from "../data/types";
import { isSortKey, searchProducts, SORT_OPTIONS } from "../lib/search";
import { track } from "../lib/analytics";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { ProductGrid } from "../components/catalog/ProductGrid";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { hasChannels } from "../lib/cta";

export const loader = async () => ({ all: await listProducts(), categories: await getCategories() });

export function Component() {
  const { all, categories } = useLoaderData() as { all: Product[]; categories: string[] };
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  // Prerendered HTML is unfiltered; apply URL state only after hydration to avoid a mismatch.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const q = hydrated ? params.get("q") ?? "" : "";
  const category = hydrated ? params.get("category") ?? "" : "";
  const sortParam = params.get("sort");
  const sort: SortKey = hydrated && isSortKey(sortParam) ? sortParam : "featured";

  const [text, setText] = useState("");
  useEffect(() => { if (hydrated) setText(params.get("q") ?? ""); }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (hydrated && hash === "#search") input.current?.focus(); }, [hydrated, hash]);

  const update = (next: Record<string, string>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) (v && !(k === "sort" && v === "featured")) ? p.set(k, v) : p.delete(k);
    setParams(p, { replace: true, preventScrollReset: true });
  };
  useEffect(() => {
    if (!hydrated || text === (params.get("q") ?? "")) return;
    const t = setTimeout(() => { update({ q: text.trim() }); if (text.trim()) track("search"); }, 250);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  const results = useMemo(() => searchProducts(all, { q, category, sort }), [all, q, category, sort]);
  const filtered = !!(q || category);
  const pill = (active: boolean) => `min-h-11 rounded-brand border px-4 text-sm font-medium transition-colors ${active ? "border-emerald bg-emerald text-white" : "border-silver bg-white text-charcoal hover:border-emerald"}`;

  return (
    <>
      <Seo {...SEO.pages.products} path="/products" />
      <PageHero eyebrow="THE COLLECTION" title="Our Collection.">Every product here has had its information verified before it appears.</PageHero>
      <section className="bg-white">
        <div className="container-x section">
          {all.length === 0 ? (
            <EmptyState title="Our collection is being prepared.">{hasChannels() ? <Button to="/contact">CONTACT US</Button> : <Button to="/contact">CONTACT</Button>}</EmptyState>
          ) : (
            <>
              <div className="mb-10 grid gap-5 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-5">
                  <label htmlFor="search" className="eyebrow mb-2 block">Search</label>
                  <div className="relative">
                    <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-forest" aria-hidden="true" />
                    <input id="search" ref={input} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search products" autoComplete="off"
                      className="min-h-12 w-full rounded-brand border border-charcoal/60 bg-white pl-11 pr-4 text-base placeholder:text-charcoal/60" />
                  </div>
                </div>
                <div className="lg:col-span-3 lg:col-start-10">
                  <label htmlFor="sort" className="eyebrow mb-2 block">Sort</label>
                  <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="min-h-12 w-full rounded-brand border border-charcoal/60 bg-white px-3 text-base">
                    {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                {categories.length > 0 && (
                  <div className="lg:col-span-12" role="group" aria-label="Filter by category">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className={pill(!category)} aria-pressed={!category} onClick={() => update({ category: "" })}>All</button>
                      {categories.map((c) => <button key={c} type="button" className={pill(category === c)} aria-pressed={category === c} onClick={() => update({ category: c })}>{c}</button>)}
                    </div>
                  </div>
                )}
              </div>
              <p className="mb-8 text-sm text-charcoal/80" aria-live="polite">{results.length} {results.length === 1 ? "product" : "products"}{filtered ? " found" : ""}</p>
              {results.length ? <ProductGrid products={results} /> : (
                <EmptyState title="No products match." body="Try a different search or category.">
                  <Button variant="outline" onClick={() => { setText(""); setParams({}, { replace: true }); }}><X size={16} /> CLEAR FILTERS</Button>
                </EmptyState>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
