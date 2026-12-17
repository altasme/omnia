import { useEffect } from "react";
import { Link, useLoaderData } from "react-router-dom";
import type { LoaderFunctionArgs } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { getProduct, getRelated } from "../data/catalog";
import type { Product } from "../data/types";
import { formatPHP } from "../lib/money";
import { productLd } from "../lib/seo";
import { track } from "../lib/analytics";
import { Seo } from "../components/layout/Seo";
import { ProductGallery } from "../components/catalog/ProductGallery";
import { ProductGrid } from "../components/catalog/ProductGrid";
import { InquiryButton } from "../components/catalog/InquiryButton";
import { PurchaseSlot } from "../components/ui/Slots";
import { Badge } from "../components/ui/Badge";
import { Component as NotFound } from "./NotFound";

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const product = await getProduct(params.slug ?? "");
  return { product, related: product ? await getRelated(product, 3) : [] };
};

export function Component() {
  const { product: p, related } = useLoaderData() as { product: Product | null; related: Product[] };
  useEffect(() => { if (p) track("view_item", { product: p.id }); }, [p]);
  if (!p) return <NotFound />;
  const docs = p.documentation.filter((d) => d.verified);
  return (
    <>
      <Seo title={p.name} description={p.shortDescription} path={`/products/${p.slug}`} jsonLd={productLd(p)} />
      <div className="container-x pt-8"><Link to="/products" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-forest hover:text-emerald"><ArrowLeft size={16} /> Back to collection</Link></div>
      <section className="container-x grid gap-10 pb-16 pt-4 lg:grid-cols-12 lg:gap-16 lg:pb-24">
        <div className="lg:col-span-7"><ProductGallery product={p} /></div>
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          {p.category && <p className="eyebrow mb-3">{p.category}</p>}
          <h1 className="!text-[clamp(2.25rem,4.5vw,3.75rem)]">{p.name}</h1>
          {p.isSample && <div className="mt-4"><Badge tone="dark">Sample</Badge></div>}
          {p.priceCentavos != null && <p className="mt-5 font-serif text-3xl text-emerald">{formatPHP(p.priceCentavos)}</p>}
          <p className="lead mt-6 text-charcoal/85">{p.description}</p>
          <div className="mt-8 flex flex-wrap gap-3"><InquiryButton product={p} /><PurchaseSlot product={p} /></div>
        </div>
      </section>
      {(p.specifications.length > 0 || docs.length > 0) && (
        <section className="bg-off-white">
          <div className="container-x section grid gap-12 lg:grid-cols-12">
            {p.specifications.length > 0 && (
              <div className="lg:col-span-6">
                <h2 className="text-3xl md:text-4xl">Specifications</h2>
                <dl className="mt-6 divide-y divide-silver border-y border-silver">
                  {p.specifications.map((s) => <div key={s.label} className="grid grid-cols-3 gap-4 py-3"><dt className="font-medium text-forest">{s.label}</dt><dd className="col-span-2">{s.value}</dd></div>)}
                </dl>
              </div>
            )}
            {docs.length > 0 && (
              <div className="lg:col-span-5 lg:col-start-8">
                <h2 className="text-3xl md:text-4xl">Documents</h2>
                <ul className="mt-6 divide-y divide-silver border-y border-silver">
                  {docs.map((d) => <li key={d.url}><a href={d.url} className="flex min-h-12 items-center gap-3 py-3 font-medium text-emerald hover:text-forest"><FileText size={18} /> {d.title}</a></li>)}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="bg-white"><div className="container-x section"><h2 className="mb-10 text-3xl md:text-4xl">You may also like</h2><ProductGrid products={related} /></div></section>
      )}
    </>
  );
}
