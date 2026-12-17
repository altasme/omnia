import { Link, useLoaderData } from "react-router-dom";
import { useLive } from "../data/useLive";
import { HOME, QUALITY, SEO } from "../data/content";
import { getVerifiedDocuments } from "../data/catalog";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Ledger } from "../components/sections/Ledger";
import { CTASection } from "../components/sections/CTASection";
import { VerificationLabel } from "../components/catalog/VerificationLabel";
import { Badge } from "../components/ui/Badge";

type Doc = { product: string; slug: string; title: string; url: string };
export const loader = async () => ({ docs: await getVerifiedDocuments() });

export function Component() {
  const loaded = (useLoaderData() as { docs: Doc[] } | null) ?? { docs: [] };
  const [{ docs }] = useLive(loaded, async () => ({ docs: await getVerifiedDocuments() }));
  const q = QUALITY;
  return (
    <>
      <Seo {...SEO.pages.quality} path="/quality" />
      <PageHeader art title={q.title} trail={[{ label: "Quality and standards" }]}>{q.intro}</PageHeader>
      <section aria-labelledby="qp-h" className="bg-pale-green">
        <div className="container-x section grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="qp-h">Our philosophy</h2>{q.philosophy.draft && <div className="mt-4"><Badge>Draft, pending approval</Badge></div>}</div>
          <p className="font-display text-3xl leading-tight text-emerald md:text-5xl lg:col-span-7 lg:col-start-6">{q.philosophy.body}</p>
        </div>
      </section>
      <section aria-labelledby="rec-h" className="bg-white">
        <div className="container-x section grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 id="rec-h">What a listing requires</h2>
            <p className="lead mt-6 max-w-xl text-charcoal/85">{HOME.transparency.never} Every other product must pass each check below before it appears on this site.</p>
            <ul className="mt-6 list-disc space-y-2 pl-5">{HOME.transparency.checks.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8"><VerificationLabel rows={HOME.transparency.labelRows} note={HOME.transparency.labelNote} /></div>
        </div>
      </section>
      <section aria-labelledby="doc-h" className="border-t border-silver bg-white">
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
      {q.sourcing && <section aria-labelledby="src-h" className="bg-white"><div className="container-x section grid lg:grid-cols-12"><h2 id="src-h" className="lg:col-span-4">Sourcing</h2><p className="lead lg:col-span-7 lg:col-start-6">{q.sourcing}</p></div></section>}
      <section aria-labelledby="tp-h" className="border-t border-silver bg-white">
        <div className="container-x section"><h2 id="tp-h" className="mb-12 max-w-xl">Transparency principles</h2><Ledger items={q.principles} /></div>
      </section>
      <CTASection title="Ask us how we know what we know." cta={{ label: "Contact us", to: "/contact" }} />
    </>
  );
}
