import { Button } from "../ui/Button";
import { MolecularMotif } from "../ui/MolecularMotif";
import type { ReactNode } from "react";

type Action = { label: string; to: string };

// Home hero: headline over the client's glass molecule banner (PH-02 closed for the hero).
export function HomeHero({ title, body, primary, secondary }: { title: string; body: string; primary: Action; secondary: Action }) {
  return (
    <section aria-labelledby="hero-h" className="relative overflow-hidden bg-white">
      <div className="container-x pb-6 pt-10 md:pt-16 lg:pt-20">
        <div className="grid lg:grid-cols-12">
          <div className="lg:col-span-9">
            <p className="eyebrow mb-6">Biotechnology &amp; Wellness</p>
            <h1 id="hero-h">{title}</h1>
          </div>
          <div className="mt-8 lg:col-span-5 lg:col-start-1">
            <p className="lead max-w-xl text-charcoal/85">{body}</p>
            <div className="mt-9 flex flex-col gap-3 min-[480px]:flex-row">
              <Button to={primary.to}>{primary.label}</Button>
              <Button to={secondary.to} variant="outline">{secondary.label}</Button>
            </div>
          </div>
        </div>
      </div>
      <picture>
        <source srcSet="/images/banners/molecules.avif" type="image/avif" />
        <img src="/images/banners/molecules.webp" width={850} height={315} alt="Translucent glass molecules resting on a still surface of pale green water." fetchPriority="high"
          className="mask-fade-x mx-auto mt-4 block h-56 w-full max-w-[1100px] object-cover object-left min-[560px]:h-auto md:mt-0" />
      </picture>
    </section>
  );
}

// Inner page hero. PH-02: molecular motif over organic ground.
export function PageHero({ eyebrow, title, children, actions, tone = "pale", compact = false }: { eyebrow?: string; title: string; children?: ReactNode; actions?: ReactNode; tone?: "pale" | "white"; compact?: boolean }) {
  return (
    <section aria-labelledby="page-h" className={`relative overflow-hidden ${tone === "pale" ? "bg-pale-green" : "bg-white"}`}>
      {!compact && <MolecularMotif className="pointer-events-none absolute -bottom-16 -right-28 h-[22rem] w-[24rem] opacity-30 md:-top-0 md:bottom-auto md:right-4 md:h-[26rem] md:w-[29rem] md:opacity-70" />}
      <MolecularMotif className="pointer-events-none absolute -bottom-24 left-[38%] hidden h-80 w-96 opacity-40 lg:block" variant={2} />
      <div className={`container-x relative ${compact ? "py-10 md:py-14" : "py-16 md:py-24 lg:py-28"}`}>
        {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
        <h1 id="page-h" className="max-w-3xl">{title}</h1>
        {children && <div className="lead mt-6 max-w-xl text-charcoal/85">{children}</div>}
        {actions && <div className="mt-9 flex flex-wrap gap-3">{actions}</div>}
      </div>
    </section>
  );
}
