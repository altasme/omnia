import { useEffect, useState } from "react";
import { useLoaderData, useParams } from "react-router-dom";
import { useLive } from "../data/useLive";
import type { LoaderFunctionArgs } from "react-router-dom";
import { FileText } from "lucide-react";
import { getProduct, getRelated } from "../data/catalog";
import type { Product } from "../data/types";
import { isPurchasable } from "../lib/cart";
import { formatPHP } from "../lib/money";
import { productLd } from "../lib/seo";
import { track } from "../lib/analytics";
import { Seo } from "../components/layout/Seo";
import { PageHeaderless } from "../components/sections/PageHeaderless";
import { ProductGallery } from "../components/catalog/ProductGallery";
import { ProductGrid } from "../components/catalog/ProductGrid";
import { InquiryButton } from "../components/catalog/InquiryButton";
import { CLASS_LABEL, VerificationLabel } from "../components/catalog/VerificationLabel";
import { FAQAccordion } from "../components/sections/FAQAccordion";
import { AddToBag, PurchaseSlot } from "../components/ui/Slots";
import { Stepper } from "../components/ui/Stepper";
import { Badge } from "../components/ui/Badge";
import { Component as NotFound } from "./NotFound";

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const product = await getProduct(params.slug ?? "");
  return { product, related: product ? await getRelated(product, 4) : [] };
};

export function Component() {
  const { slug = "" } = useParams();
  const loaded = (useLoaderData() as { product: Product | null; related: Product[] } | null) ?? { product: null, related: [] };
  // Products created in /admin after the last build have no prerendered data: load them live and say so, never a false "not found".
  const [{ product: p, related }, ready] = useLive(loaded, async () => {
    const product = await getProduct(slug);
    return { product, related: product ? await getRelated(product, 4) : [] };
  }, [slug]);
  const [qty, setQty] = useState(1);
  useEffect(() => { if (p) track("view_item", { product: p.id }); }, [p]);
  if (!p && !ready) return <p className="container-x py-24 text-charcoal/80" aria-live="polite">Loading...</p>;
  if (!p) return <NotFound />;
  const docs = p.documentation.filter((d) => d.verified);
  const ev = p.approvalEvidence;
  const rows = [
    { field: "Listing", value: p.visibility === "published" ? "Published" : "Draft" },
    { field: "Regulatory review", value: p.regulatoryReview === "approved" ? "Approved" : p.regulatoryReview },
    { field: "Classification", value: CLASS_LABEL[p.classification] ?? p.classification },
    ...(ev ? [{ field: "Authority", value: ev.authority }, { field: "Reference", value: ev.reference }, { field: "Checked on", value: ev.checkedOn }] : []),
  ];
  const details = [
    { q: "Description", a: <p>{p.description}</p> },
    ...(p.specifications.length ? [{ q: "Specifications", a: <dl className="divide-y divide-silver border-y border-silver">{p.specifications.map((s) => <div key={s.label} className="grid grid-cols-3 gap-4 py-3"><dt className="font-medium text-forest">{s.label}</dt><dd className="col-span-2">{s.value}</dd></div>)}</dl> }] : []),
    ...(docs.length ? [{ q: "Documents", a: <ul className="divide-y divide-silver border-y border-silver">{docs.map((d) => <li key={d.url}><a href={d.url} className="flex min-h-12 items-center gap-3 py-3 font-medium text-emerald hover:text-forest"><FileText size={18} /> {d.title}</a></li>)}</ul> }] : []),
  ];
  return (
    <>
      <Seo title={p.name} description={p.shortDescription} path={`/products/${p.slug}`} jsonLd={productLd(p)} />
      <PageHeaderless trail={[{ label: "Shop", to: "/products" }, ...(p.category ? [{ label: p.category, to: `/products?category=${encodeURIComponent(p.category)}` }] : []), { label: p.name }]} />
      <section className="container-x grid gap-10 pb-16 pt-6 lg:grid-cols-12 lg:gap-16 lg:pb-24">
        <div className="lg:col-span-7"><ProductGallery product={p} /></div>
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          {p.category && <p className="text-sm text-forest">{p.category}</p>}
          <h1 className="mt-1 !text-[clamp(2.25rem,4.5vw,3.5rem)]">{p.name}</h1>
          {p.isSample && <div className="mt-3"><Badge tone="dark">Sample</Badge></div>}
          <p className="price mt-5 text-4xl">{p.priceCentavos != null ? formatPHP(p.priceCentavos) : <span className="font-sans text-lg font-medium text-charcoal/80">Price on request</span>}</p>
          <p className="mt-5 text-charcoal/85">{p.shortDescription}</p>
          <div className="mt-7 space-y-3">
            {isPurchasable(p) && (
              <div className="flex items-center gap-3"><Stepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(99, n)))} label="Quantity" /><div className="flex-1"><AddToBag product={p} qty={qty} full /></div></div>
            )}
            <InquiryButton product={p} variant={isPurchasable(p) ? "outline" : "primary"} />
            <PurchaseSlot product={p} />
            <p className="text-sm text-charcoal/80">No payment is taken on this site. Omnia confirms availability, the final amount and delivery after you send your request.</p>
          </div>
          <VerificationLabel className="mt-8" rows={rows} />
        </div>
      </section>
      <section className="border-t border-silver bg-white"><div className="container-x section grid lg:grid-cols-12"><div className="lg:col-span-8"><FAQAccordion items={details} idPrefix="detail" defaultOpen="detail-0" /></div></div></section>
      {related.length > 0 && <section className="border-t border-silver bg-white"><div className="container-x section"><h2 className="mb-10">You may also like</h2><ProductGrid products={related} cols={4} /></div></section>}
    </>
  );
}
