import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { FOOTER, ORG } from "../../data/content";
import { getChannels } from "../../lib/cta";
import { Logo } from "./Logo";

const link = "inline-flex min-h-8 items-center text-white/90 transition-colors hover:text-mint";
export function Footer() {
  const channels = getChannels();
  return (
    <footer className="on-dark bg-emerald text-mint">
      <div className="container-x border-t border-mint/30 py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo size={64} tone="light" />
            <p className="mt-6 max-w-xs font-display text-[1.75rem] leading-[1.15] text-white">{FOOTER.blurb}</p>
            {ORG.address && <p className="mt-5 max-w-xs text-sm text-white/80">{ORG.address}</p>}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 lg:col-span-4 lg:col-start-5">
            {FOOTER.columns.map((c) => (
              <div key={c.title}>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-mint">{c.title}</h2>
                <ul className="mt-4 space-y-1.5">{c.links.map((l) => <li key={l.to}><Link to={l.to} className={link}>{l.label}</Link></li>)}</ul>
              </div>
            ))}
          </nav>

          {channels.length > 0 && (
            <div className="lg:col-span-4">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-mint">{FOOTER.contactTitle}</h2>
              <p className="mt-4 text-sm text-white/80">{FOOTER.contactNote}</p>
              <ul className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:items-start">
                {channels.map((c) => (
                  <li key={c.id}>
                    <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex min-h-11 items-center gap-2 rounded-brand border border-mint/40 px-4 text-sm font-medium text-white transition-colors hover:border-mint hover:bg-white/10">
                      {c.label}{c.external && <ArrowUpRight size={15} aria-hidden="true" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className={`container-x flex flex-col gap-4 pt-6 text-sm text-mint/90 sm:flex-row sm:items-center sm:justify-between ${channels.length ? "pb-24 md:pb-6" : "pb-6"}`}>
          <p>&copy; {new Date().getFullYear()} {ORG.legalName ?? ORG.name}. Prices in Philippine pesos.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <ul className="flex gap-6">{FOOTER.policies.map((p) => <li key={p.to}><Link to={p.to} className="hover:text-white">{p.label}</Link></li>)}</ul>
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-white hover:text-mint"><ArrowUp size={15} aria-hidden="true" /> {FOOTER.backToTop}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
