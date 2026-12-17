import { Link, useLoaderData } from "react-router-dom";
import { useLive } from "../data/useLive";
import { ArrowRight, Check } from "lucide-react";
import { HOME, SEO, FAQS } from "../data/content";
import { getCategories, getFeatured } from "../data/catalog";
import type { Product } from "../data/types";
import { getChannels } from "../lib/cta";
import { Seo } from "../components/layout/Seo";
import { HomeHero } from "../components/hero/HomeHero";
import { Ledger } from "../components/sections/Ledger";
import { FAQAccordion } from "../components/sections/FAQAccordion";
import { CTASection } from "../components/sections/CTASection";
import { ProductGrid } from "../components/catalog/ProductGrid";
import { VerificationLabel } from "../components/catalog/VerificationLabel";
import { Button } from "../components/ui/Button";

export const loader = async () => ({ featured: await getFeatured(4), categories: await getCategories() });

export function Component() {
  const loaded = (useLoaderData() as { featured: Product[]; categories: string[] } | null) ?? { featured: [], categories: [] };
  const [live] = useLive(loaded, async () => ({ featured: await getFeatured(4), categories: await getCategories() }));
  const { featured, categories } = live;
  const h = HOME;
  const faqs = FAQS.flatMap((g) => g.items).slice(0, h.faq.count);
  const channels = getChannels().filter((c) => c.id !== "facebook");
  return (
    <>
      <Seo {...SEO.pages.home} path="/" home />
      <HomeHero {...h.hero} />

      {/* Trust bar: continues the hero water */}
      <section aria-label="Why shop with Omnia" className="on-dark bg-emerald text-white">
        <div className="container-x grid divide-y divide-mint/30 border-t border-mint/30 md:grid-cols-3 md:divide-x md:divide-y-0">
          {h.trust.map((t) => (
            <div key={t.title} className="py-6 md:px-8 md:py-9 md:first:pl-0 md:last:pr-0">
              <h2 className="font-display text-2xl !text-white">{t.title}</h2>
              <p className="mt-2 text-white/85">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Introduction */}
      <section aria-labelledby="intro-h" className="bg-white">
        <div className="container-x section grid gap-10 lg:grid-cols-12 lg:gap-16">
          <h2 id="intro-h" className="lg:col-span-5">{h.intro.title}</h2>
          <div className="space-y-5 lg:col-span-6 lg:col-start-7">
            {h.intro.columns.map((c) => <p key={c} className="lead">{c}</p>)}
            <Link to={h.intro.cta.to} className="inline-flex min-h-11 items-center gap-2 font-semibold text-emerald underline underline-offset-4 hover:text-forest">{h.intro.cta.label} <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      {/* Collection */}
      <section aria-labelledby="coll-h" className="border-t border-silver bg-white">
        <div className="container-x section">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="coll-h" className="max-w-2xl">{h.collection.title}</h2>
            {featured.length > 0 && <Link to={h.collection.cta.to} className="inline-flex min-h-11 items-center gap-2 font-semibold text-emerald underline underline-offset-4 hover:text-forest">{h.collection.cta.label} <ArrowRight size={16} /></Link>}
          </div>
          {categories.length > 1 && (
            <ul className="mb-10 flex flex-wrap gap-2" aria-label="Shop by category">
              {categories.map((c) => <li key={c}><Link to={`/products?category=${encodeURIComponent(c)}`} className="inline-flex min-h-11 items-center rounded-brand border border-silver px-4 text-sm font-medium hover:border-emerald">{c}</Link></li>)}
            </ul>
          )}
          {featured.length > 0 ? <ProductGrid products={featured} cols={4} /> : (
            <div className="grid gap-8 border-y border-silver py-12 lg:grid-cols-12 lg:py-16">
              <div className="lg:col-span-7"><p className="font-display text-3xl text-emerald md:text-5xl">{h.collection.emptyTitle}</p><p className="lead mt-4 max-w-xl text-charcoal/85">{h.collection.emptyBody}</p></div>
              <div className="flex flex-wrap items-end gap-3 lg:col-span-5 lg:justify-end">
                {channels.slice(0, 2).map((c) => <Button key={c.id} href={c.href} external={c.external}>{c.label}</Button>)}
                <Button to="/contact" variant="outline">Contact us</Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-h" className="bg-pale-green">
        <div className="container-x section">
          <h2 id="values-h" className="mb-12 max-w-3xl">{h.values.title}</h2>
          <Ledger items={h.values.items} />
        </div>
      </section>

      {/* Transparency, shown as the record itself */}
      <section aria-labelledby="trans-h" className="bg-white">
        <div className="container-x section grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 id="trans-h">{h.transparency.title}</h2>
            <p className="lead mt-6 max-w-xl text-charcoal/85">{h.transparency.body}</p>
            <ul className="mt-8 space-y-3">
              {h.transparency.checks.map((c) => <li key={c} className="flex items-start gap-3"><Check size={20} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" /><span>{c}</span></li>)}
            </ul>
            <p className="mt-6 font-medium text-emerald">{h.transparency.never}</p>
            <div className="mt-9"><Button to={h.transparency.cta.to}>{h.transparency.cta.label}</Button></div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8"><VerificationLabel rows={h.transparency.labelRows} note={h.transparency.labelNote} /></div>
        </div>
      </section>

      {/* Knowledge (hidden until C4) */}
      {h.knowledge.items.length > 0 && (
        <section aria-labelledby="know-h" className="bg-white">
          <div className="container-x section">
            <h2 id="know-h" className="mb-10">{h.knowledge.title}</h2>
            <Ledger items={h.knowledge.items.slice(0, 3)} />
          </div>
        </section>
      )}

      {/* FAQ */}
      <section aria-labelledby="faq-h" className="border-t border-silver bg-white">
        <div className="container-x section grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="faq-h">{h.faq.title}</h2>
            <div className="mt-8"><Button to={h.faq.cta.to} variant="outline">{h.faq.cta.label}</Button></div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><FAQAccordion items={faqs} idPrefix="home-faq" /></div>
        </div>
      </section>

      <CTASection {...h.cta} />
    </>
  );
}
