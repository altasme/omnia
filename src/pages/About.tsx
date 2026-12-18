import { Gem, Heart, Lightbulb, UserRound } from "lucide-react";
import { ABOUT, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { CTASection } from "../components/sections/CTASection";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";

// One mark per value, in the order the values are written.
const MARKS = [<Gem key="g" size={26} strokeWidth={1.4} />, <Heart key="h" size={26} strokeWidth={1.4} />, <Lightbulb key="l" size={26} strokeWidth={1.4} />, <UserRound key="u" size={26} strokeWidth={1.4} />];

export function Component() {
  const a = ABOUT;
  const narrative = [["Our story", a.story], ["Our mission", a.mission], ["Our vision", a.vision]] as const;
  return (
    <>
      <Seo {...SEO.pages.about} path="/about" />
      <PageHeader art title={a.title} trail={[{ label: "About" }]}
        actions={<><Button to="/products">Explore the shop</Button><Button to="/contact" variant="outline">Contact us</Button></>}>{a.intro}</PageHeader>

      {narrative.filter(([, t]) => t).map(([h, t]) => (
        <section key={h} className="bg-white"><div className="container-x section grid lg:grid-cols-12"><h2 className="lg:col-span-4">{h}</h2><p className="lead lg:col-span-7 lg:col-start-6">{t}</p></div></section>
      ))}

      <section aria-labelledby="phil-h" className="relative overflow-hidden bg-pale-green">
        <div className="container-x section grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="relative lg:col-span-5">
            <picture>
              <source srcSet="/images/hero/water-tall.avif" type="image/avif" />
              <img src="/images/hero/water-tall.webp" alt="" width={900} height={1125} loading="lazy" className="aspect-[4/5] w-full rounded-[4px] object-cover object-[50%_60%]" />
            </picture>
            <div aria-hidden="true" className="absolute -bottom-5 -right-5 -z-10 hidden size-40 rounded-full bg-mint/60 lg:block" />
          </div>
          <div className="lg:col-span-7">
            <h2 id="phil-h" className="!text-[clamp(1.5rem,2.4vw,2rem)] !font-medium !text-forest">{a.philosophy.title}</h2>
            {a.philosophy.draft && <div className="mt-3"><Badge>Draft, pending approval</Badge></div>}
            <p className="mt-6 font-display text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.25] tracking-[-0.025em] text-emerald">{a.philosophy.body}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="values-h" className="bg-white">
        <div className="container-x section">
          <h2 id="values-h" className="max-w-3xl">{a.valuesTitle}</h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[4px] border border-silver bg-silver md:grid-cols-2">
            {a.values.map((v, i) => (
              <li key={v.title} className="bg-white p-8 md:p-10">
                <span className="grid size-14 place-items-center rounded-full bg-pale-green text-forest">{MARKS[i % MARKS.length]}</span>
                <h3 className="mt-6 font-display text-3xl text-emerald md:text-[2rem]">{v.title}</h3>
                <p className="lead mt-3 max-w-md text-charcoal/85">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CTASection title={a.cta.title} cta={a.cta.cta} />
    </>
  );
}
