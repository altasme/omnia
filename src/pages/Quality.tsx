import { useLoaderData } from "react-router-dom";
import { QUALITY, SEO } from "../data/content";
import { getVerifiedDocuments } from "../data/catalog";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { FeatureCard } from "../components/sections/FeatureCard";
import { CTASection } from "../components/sections/CTASection";
import { Badge } from "../components/ui/Badge";
import { Reveal } from "../components/ui/Reveal";
import { Link } from "react-router-dom";

type Doc = { product: string; slug: string; title: string; url: string };
export const loader = async () => ({ docs: await getVerifiedDocuments() });

export function Component() {
  const { docs } = useLoaderData() as { docs: Doc[] };
  const q = QUALITY;
  return (
    <>
      <Seo {...SEO.pages.quality} path="/quality" />
      <PageHero eyebrow="QUALITY AND STANDARDS" title={q.title}>{q.intro}</PageHero>
      <section aria-labelledby="qp-h" className="bg-white">
        <div className="container-x section grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4"><h2 id="qp-h">Our philosophy</h2>{q.philosophy.draft && <div className="mt-4"><Badge>Draft, pending approval</Badge></div>}</Reveal>
          <Reveal className="lg:col-span-7 lg:col-start-6" delay={100}><p className="font-serif text-3xl leading-snug text-emerald md:text-4xl">{q.philosophy.body}</p></Reveal>
        </div>
      </section>
      <section aria-labelledby="doc-h" className="bg-off-white">
        <div className="container-x section grid gap-8 lg:grid-cols-12">
          <h2 id="doc-h" className="lg:col-span-4">Documentation</h2>
          <div className="lg:col-span-7 lg:col-start-6">
            {docs.length === 0 ? <p className="lead">{q.documentsEmpty}</p> : (
              <ul className="divide-y divide-silver border-y border-silver">
                {docs.map((d) => <li key={d.url} className="flex flex-wrap items-baseline justify-between gap-2 py-4"><a href={d.url} className="font-medium text-emerald underline underline-offset-4">{d.title}</a><Link to={`/products/${d.slug}`} className="text-sm text-forest">{d.product}</Link></li>)}
              </ul>
            )}
          </div>
        </div>
      </section>
      {q.sourcing && (
        <section aria-labelledby="src-h" className="bg-white"><div className="container-x section grid lg:grid-cols-12"><h2 id="src-h" className="lg:col-span-4">Sourcing</h2><p className="lead lg:col-span-7 lg:col-start-6">{q.sourcing}</p></div></section>
      )}
      <section aria-labelledby="tp-h" className="bg-white">
        <div className="container-x section">
          <h2 id="tp-h" className="max-w-xl">Transparency principles</h2>
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {q.principles.map((v, i) => <Reveal key={v.title} delay={i * 80}><FeatureCard index={i + 1} title={v.title} body={v.body} /></Reveal>)}
          </div>
        </div>
      </section>
      <CTASection title="Ask us how we know what we know." cta={{ label: "CONTACT US", to: "/contact" }} />
    </>
  );
}
