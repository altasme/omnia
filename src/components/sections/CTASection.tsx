import { Button } from "../ui/Button";
import { getChannels } from "../../lib/cta";
import { hasSlot, slotImage } from "../../data/runtime";

// Closing band. Offers the live channels directly when they exist, otherwise the contact page.
export function CTASection({ title, body, cta }: { title: string; body?: string; cta: { label: string; to: string } }) {
  const channels = getChannels().filter((c) => c.id !== "facebook" && c.id !== "instagram").slice(0, 2);
  return (
    <section aria-labelledby="cta-h" className="on-dark relative isolate overflow-hidden bg-emerald">
      {hasSlot("cta.background") ? (
        <img src={slotImage("cta.background", "")} alt="" loading="lazy" aria-hidden="true" className="absolute inset-0 -z-20 size-full object-cover" />
      ) : (
        <picture aria-hidden="true">
          <source srcSet="/images/hero/water-wide.avif" type="image/avif" />
          <img src="/images/hero/water-wide.webp" alt="" width={1920} height={1000} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover object-[80%_90%]" />
        </picture>
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-emerald/[0.88]" />
      <div className="container-x section grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 id="cta-h" className="!text-white">{title}</h2>
          {body && <p className="lead mt-5 max-w-xl text-white/90">{body}</p>}
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
          {channels.map((c) => <Button key={c.id} href={c.href} external={c.external} variant="light">{c.label}</Button>)}
          <Button to={cta.to} variant={channels.length ? "ghost" : "light"}>{cta.label}</Button>
        </div>
      </div>
    </section>
  );
}
