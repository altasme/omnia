import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { hasSlot, slotImage } from "../../data/runtime";

// Inner page title block: plain, typographic, with a breadcrumb. No decoration.
export function PageHeader({ title, trail, children, actions, compact = false, art = false }: { title: string; trail?: { label: string; to?: string }[]; children?: ReactNode; actions?: ReactNode; compact?: boolean; art?: boolean }) {
  return (
    <section aria-labelledby="page-h" className={`relative isolate overflow-hidden bg-white ${compact ? "" : "border-b border-silver"}`}>
      {art && (
        hasSlot("header.art") ? (
          <img src={slotImage("header.art", "")} alt="" aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden h-full w-[58%] object-cover lg:block" />
        ) : (
          <picture aria-hidden="true">
            <source srcSet="/images/hero/water-wide.avif" type="image/avif" />
            <img src="/images/hero/water-wide.webp" alt="" width={1920} height={1000} loading="eager" className="absolute inset-y-0 right-0 -z-10 hidden h-full w-[58%] object-cover object-[78%_50%] lg:block" />
          </picture>
        )
      )}
      {art && <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,#fff_42%,rgba(255,255,255,0.78)_58%,rgba(255,255,255,0)_82%)] lg:block" />}
      <div className={`container-x ${compact ? "py-6 md:py-8" : "py-10 md:py-16"}`}>
        {trail && (
          <nav aria-label="Breadcrumb" className={`${compact ? "mb-3" : "mb-5"} text-sm text-charcoal/80`}>
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="underline-offset-4 hover:underline">Home</Link></li>
              {trail.map((t) => <li key={t.label} className="flex items-center gap-2"><span aria-hidden="true">/</span>{t.to ? <Link to={t.to} className="underline-offset-4 hover:underline">{t.label}</Link> : <span aria-current="page">{t.label}</span>}</li>)}
            </ol>
          </nav>
        )}
        <h1 id="page-h" className={`max-w-4xl ${compact ? "!text-[clamp(2rem,3.4vw,2.75rem)]" : "!text-[clamp(2.25rem,5vw,4rem)]"}`}>{title}</h1>
        {children && <div className={`lead max-w-2xl text-charcoal/85 ${compact ? "mt-2" : "mt-5"}`}>{children}</div>}
        {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
      </div>
    </section>
  );
}
