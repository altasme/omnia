import { Link, useLoaderData } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HOME, SEO, FAQS } from "../data/content";
import { getFeatured } from "../data/catalog";
import type { Product } from "../data/types";
import { Seo } from "../components/layout/Seo";
import { HomeHero } from "../components/sections/HeroSection";
import { SectionCurve } from "../components/sections/SectionCurve";
import { SectionHeading } from "../components/sections/SectionHeading";
import { FeatureCard } from "../components/sections/FeatureCard";
import { FAQAccordion } from "../components/sections/FAQAccordion";
import { CTASection } from "../components/sections/CTASection";
import { ProductGrid } from "../components/catalog/ProductGrid";
import { Button } from "../components/ui/Button";
import { MolecularMotif } from "../components/ui/MolecularMotif";
import { Reveal } from "../components/ui/Reveal";

export const loader = async () => ({ featured: await getFeatured(4) });

export function Component() {
  const { featured } = useLoaderData() as { featured: Product[] };
  const h = HOME;
  const faqs = FAQS.flatMap((g) => g.items).slice(0, h.faq.count);
  return (
    <>
      <Seo {...SEO.pages.home} path="/" home />
      <HomeHero {...h.hero} />

      {/* 2. Introduction */}
      <SectionCurve color="var(--color-pale-green)" />
      <section aria-labelledby="intro-h" className="relative overflow-hidden bg-pale-green">
        <MolecularMotif className="pointer-events-none absolute -bottom-16 right-0 h-80 w-96 opacity-60" variant={2} />
        <div className="container-x section relative grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5"><SectionHeading eyebrow={h.intro.eyebrow} title={h.intro.title} as="h2" /></Reveal>
          <Reveal className="space-y-6 lg:col-span-6 lg:col-start-7 lg:pt-10" delay={120}>
            {h.intro.columns.map((c) => <p key={c} className="lead">{c}</p>)}
            <Button to={h.intro.cta.to} variant="outline">{h.intro.cta.label}</Button>
          </Reveal>
        </div>
      </section>

      {/* 3. Collection preview (hidden if no eligible products) */}
      {featured.length > 0 && (
        <section aria-labelledby="coll-h" className="bg-white">
          <div className="container-x section">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow={h.collection.eyebrow} title={h.collection.title} />
              <Link to={h.collection.cta.to} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-emerald hover:text-forest">{h.collection.cta.label} <ArrowRight size={16} /></Link>
            </div>
            <ProductGrid products={featured} cols={4} />
          </div>
        </section>
      )}

      {/* 4. Values */}
      <section aria-labelledby="values-h" className="on-dark bg-emerald text-white">
        <div className="container-x section grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow mb-4">{h.values.eyebrow}</p>
            <h2 id="values-h" className="!text-white">{h.values.title}</h2>
          </Reveal>
          <div className="grid gap-10 md:grid-cols-3 lg:col-span-8">
            {h.values.items.map((v, i) => <Reveal key={v.title} delay={i * 100}><FeatureCard dark index={i + 1} title={v.title} body={v.body} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* 5. Transparency */}
      <section aria-labelledby="trans-h" className="relative overflow-hidden bg-off-white">
        <MolecularMotif className="pointer-events-none absolute -left-24 top-10 hidden h-96 w-[28rem] opacity-50 lg:block" />
        <div className="container-x section relative grid lg:grid-cols-12">
          <Reveal className="lg:col-span-7 lg:col-start-5">
            <p className="eyebrow mb-4">{h.transparency.eyebrow}</p>
            <h2 id="trans-h">{h.transparency.title}</h2>
            <p className="lead mt-6 max-w-xl text-charcoal/85">{h.transparency.body}</p>
            <div className="mt-9"><Button to={h.transparency.cta.to}>{h.transparency.cta.label}</Button></div>
          </Reveal>
        </div>
      </section>

      {/* 6. Knowledge (hidden until C4) */}
      {h.knowledge.items.length > 0 && (
        <section aria-labelledby="know-h" className="bg-white">
          <div className="container-x section">
            <SectionHeading eyebrow={h.knowledge.eyebrow} title={h.knowledge.title} />
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {h.knowledge.items.slice(0, 3).map((k) => <Link key={k.to} to={k.to}><FeatureCard title={k.title} body={k.body} /></Link>)}
            </div>
          </div>
        </section>
      )}

      {/* 7. FAQ preview */}
      <section aria-labelledby="faq-h" className="bg-white">
        <div className="container-x section grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow mb-4">{h.faq.eyebrow}</p>
            <h2 id="faq-h">{h.faq.title}</h2>
            <div className="mt-8"><Button to={h.faq.cta.to} variant="outline">{h.faq.cta.label}</Button></div>
          </Reveal>
          <Reveal className="lg:col-span-7 lg:col-start-6" delay={100}><FAQAccordion items={faqs} idPrefix="home-faq" /></Reveal>
        </div>
      </section>

      {/* 8. CTA */}
      <CTASection {...h.cta} />
    </>
  );
}
