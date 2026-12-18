import { FAQ_PAGE, FAQS, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { FAQAccordion } from "../components/sections/FAQAccordion";
import { CTASection } from "../components/sections/CTASection";

export function Component() {
  return (
    <>
      <Seo {...SEO.pages.faqs} path="/faqs" />
      <PageHeader title={FAQ_PAGE.title} trail={[{ label: "FAQs" }]}>{FAQ_PAGE.intro}</PageHeader>
      <div className="container-x section space-y-16">
        {FAQS.map((g, gi) => (
          <section key={g.title} aria-labelledby={`g${gi}`} className="grid gap-6 lg:grid-cols-12">
            {FAQS.length > 1 ? <h2 id={`g${gi}`} className="text-3xl md:text-4xl lg:col-span-4">{g.title}</h2> : <h2 id={`g${gi}`} className="sr-only">{g.title}</h2>}
            <div className={FAQS.length > 1 ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-9"}><FAQAccordion items={g.items} idPrefix={`g${gi}`} /></div>
          </section>
        ))}
      </div>
      <CTASection title="Still have a question?" cta={{ label: "Get in touch", to: "/contact" }} />
    </>
  );
}
