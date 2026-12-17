import { ABOUT, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Ledger } from "../components/sections/Ledger";
import { CTASection } from "../components/sections/CTASection";
import { Badge } from "../components/ui/Badge";

export function Component() {
  const a = ABOUT;
  const narrative = [["Our story", a.story], ["Our mission", a.mission], ["Our vision", a.vision]] as const;
  return (
    <>
      <Seo {...SEO.pages.about} path="/about" />
      <PageHeader art title={a.title} trail={[{ label: "About" }]}>{a.intro}</PageHeader>
      {narrative.filter(([, t]) => t).map(([h, t]) => (
        <section key={h} className="bg-white"><div className="container-x section grid lg:grid-cols-12"><h2 className="lg:col-span-4">{h}</h2><p className="lead lg:col-span-7 lg:col-start-6">{t}</p></div></section>
      ))}
      <section aria-labelledby="phil-h" className="bg-pale-green">
        <div className="container-x section grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="phil-h">{a.philosophy.title}</h2>{a.philosophy.draft && <div className="mt-4"><Badge>Draft, pending approval</Badge></div>}</div>
          <p className="font-display text-3xl leading-tight text-emerald md:text-5xl lg:col-span-7 lg:col-start-6">{a.philosophy.body}</p>
        </div>
      </section>
      <section aria-labelledby="values-h" className="bg-white">
        <div className="container-x section">
          <h2 id="values-h" className="mb-12 max-w-2xl">Four values we hold to.</h2>
          <Ledger grid items={a.values} />
        </div>
      </section>
      <CTASection title={a.cta.title} cta={a.cta.cta} />
    </>
  );
}
