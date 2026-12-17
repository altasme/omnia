import { useEffect, useMemo, useRef, useState } from "react";
import { useLive } from "../data/useLive";
import { useLoaderData, useLocation, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SEO } from "../data/content";
import { listProducts, getCategories } from "../data/catalog";
import type { Product, SortKey } from "../data/types";
import { isSortKey, searchProducts, SORT_OPTIONS } from "../lib/search";
import { track } from "../lib/analytics";
import { hasChannels } from "../lib/cta";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { ProductGrid } from "../components/catalog/ProductGrid";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";

export const loader = async () => ({ all: await listProducts(), categories: await getCategories() });

export function Component() {
  const loaded = (useLoaderData() as { all: Product[]; categories: string[] } | null) ?? { all: [], categories: [] };
  const [{ all, categories }, ready] = useLive(loaded, async () => ({ all: await listProducts(), categories: await getCategories() }));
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
  useEffect(() => { if (hydrated) setText(params.get("q") ?? ""); }, [hydrated, params]);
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
  const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c, all.filter((p) => p.category === c).length])), [all, categories]);
  const filtered = !!(q || category);
  const clear = () => { setText(""); setParams({}, { replace: true }); };
  const cat = (active: boolean) => `flex min-h-11 w-full items-center justify-between rounded-brand px-3 text-left text-[0.9375rem] ${active ? "bg-emerald font-semibold text-white" : "text-charcoal hover:bg-pale-green"}`;

  const filters = (
    <div className="space-y-8">
      <div>
        <label htmlFor="search" className="field-label">Search</label>
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-forest" aria-hidden="true" />
          <input id="search" ref={input} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search products" autoComplete="off" className="input pl-11" />
        </div>
      </div>
      {categories.length > 0 && (
        <div role="group" aria-labelledby="cat-h">
          <h2 id="cat-h" className="field-label">Category</h2>
          <ul className="space-y-1">
            <li><button type="button" className={cat(!category)} aria-pressed={!category} onClick={() => update({ category: "" })}>All products <span className="tabular-nums opacity-80">{all.length}</span></button></li>
            {categories.map((c) => <li key={c}><button type="button" className={cat(category === c)} aria-pressed={category === c} onClick={() => update({ category: c })}>{c} <span className="tabular-nums opacity-80">{counts[c]}</span></button></li>)}
          </ul>
        </div>
      )}
      <div>
        <label htmlFor="sort" className="field-label">Sort by</label>
        <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="input">{SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      </div>
    </div>
  );

  return (
    <>
      <Seo {...SEO.pages.products} path="/products" />
      <PageHeader compact title="Shop the collection." trail={[{ label: "Shop" }]}>Every product here has had its information verified before it appears.</PageHeader>
      <section className="bg-white">
        <div className="container-x py-8 md:py-10">
          {all.length === 0 && !ready ? (
            <p className="py-16 text-charcoal/80" aria-live="polite">Loading the collection...</p>
          ) : all.length === 0 ? (
            <EmptyState title="Our collection is being prepared." body="Products are listed here once their information has been verified.">
              <Button to="/contact">{hasChannels() ? "Ask about upcoming products" : "Contact us"}</Button>
            </EmptyState>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <aside className="lg:col-span-3" aria-label="Filters">
                <details className="group lg:hidden" open={filtered || undefined}>
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-brand border border-emerald px-4 font-semibold text-emerald"><span className="inline-flex items-center gap-2"><SlidersHorizontal size={18} /> Search, filter and sort</span><span className="text-sm font-normal">{filtered ? "Filters on" : ""}</span></summary>
                  <div className="pt-6">{filters}</div>
                </details>
                <div className="sticky top-28 hidden lg:block">{filters}</div>
              </aside>
              <div className="lg:col-span-9">
                <div className="mb-8 flex flex-wrap items-center gap-3 border-b border-silver pb-4">
                  <p className="mr-auto text-[0.9375rem] font-medium" aria-live="polite">{results.length} {results.length === 1 ? "product" : "products"}</p>
                  {q && <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-brand border border-silver px-3 text-sm" onClick={() => { setText(""); update({ q: "" }); }}>Search: {q} <X size={14} aria-label="Remove search filter" /></button>}
                  {category && <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-brand border border-silver px-3 text-sm" onClick={() => update({ category: "" })}>{category} <X size={14} aria-label="Remove category filter" /></button>}
                </div>
                {results.length ? <ProductGrid products={results} /> : (
                  <EmptyState title="No products match." body="Try a different search or category."><Button variant="outline" onClick={clear}><X size={16} /> Clear filters</Button></EmptyState>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
