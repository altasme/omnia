import { Button } from "../ui/Button";
import { MolecularMotif } from "../ui/MolecularMotif";
import { SectionCurve } from "./SectionCurve";

export function CTASection({ title, body, cta }: { title: string; body?: string; cta: { label: string; to: string } }) {
  return (
    <section aria-labelledby="cta-h">
      <SectionCurve color="var(--color-pale-green)" />
      <div className="relative overflow-hidden bg-pale-green">
        <MolecularMotif className="pointer-events-none absolute -right-16 top-0 h-[22rem] w-[24rem] opacity-60 md:right-10" variant={2} />
        <div className="container-x section relative">
          <h2 id="cta-h" className="max-w-3xl">{title}</h2>
          {body && <p className="lead mt-5 max-w-xl text-charcoal/85">{body}</p>}
          <div className="mt-9"><Button to={cta.to}>{cta.label}</Button></div>
        </div>
      </div>
    </section>
  );
}
