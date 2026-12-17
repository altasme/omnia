import { FAQS, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { FAQAccordion } from "../components/sections/FAQAccordion";
import { CTASection } from "../components/sections/CTASection";
import { Badge } from "../components/ui/Badge";

export function Component() {
  return (
    <>
      <Seo {...SEO.pages.faqs} path="/faqs" />
      <PageHero eyebrow="FAQS" title="Frequently Asked Questions.">Plain answers to common questions. <span className="ml-1 align-middle"><Badge>Draft answers</Badge></span></PageHero>
      <div className="container-x section space-y-16">
        {FAQS.map((g, gi) => (
          <section key={g.title} aria-labelledby={`g${gi}`} className="grid gap-6 lg:grid-cols-12">
            <h2 id={`g${gi}`} className="text-3xl md:text-4xl lg:col-span-4">{g.title}</h2>
            <div className="lg:col-span-7 lg:col-start-6"><FAQAccordion items={g.items} idPrefix={`g${gi}`} /></div>
          </section>
        ))}
      </div>
      <CTASection title="Still have a question?" cta={{ label: "GET IN TOUCH", to: "/contact" }} />
    </>
  );
}
