import { ABOUT, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { SectionHeading } from "../components/sections/SectionHeading";
import { FeatureCard } from "../components/sections/FeatureCard";
import { CTASection } from "../components/sections/CTASection";
import { Badge } from "../components/ui/Badge";
import { Reveal } from "../components/ui/Reveal";

export function Component() {
  const a = ABOUT;
  const narrative = [["Our story", a.story], ["Our mission", a.mission], ["Our vision", a.vision]] as const;
  return (
    <>
      <Seo {...SEO.pages.about} path="/about" />
      <PageHero eyebrow="ABOUT OMNIA" title={a.title}>{a.intro}</PageHero>
      {narrative.filter(([, t]) => t).map(([h, t]) => (
        <section key={h} className="bg-white"><div className="container-x section grid lg:grid-cols-12"><h2 className="lg:col-span-4">{h}</h2><p className="lead lg:col-span-7 lg:col-start-6">{t}</p></div></section>
      ))}
      <section aria-labelledby="phil-h" className="bg-white">
        <div className="container-x section grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 id="phil-h">{a.philosophy.title}</h2>
            {a.philosophy.draft && <div className="mt-4"><Badge>Draft, pending approval</Badge></div>}
          </Reveal>
          <Reveal className="lg:col-span-7 lg:col-start-6" delay={100}><p className="font-serif text-3xl leading-snug text-emerald md:text-4xl">{a.philosophy.body}</p></Reveal>
        </div>
      </section>
      <section aria-labelledby="values-h" className="bg-off-white">
        <div className="container-x section">
          <SectionHeading eyebrow="WHAT WE VALUE" title="Four values we hold to." as="h2" />
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {a.values.map((v, i) => <Reveal key={v.title} delay={i * 80}><FeatureCard index={i + 1} title={v.title} body={v.body} /></Reveal>)}
          </div>
        </div>
      </section>
      <CTASection title={a.cta.title} cta={a.cta.cta} />
    </>
  );
}
