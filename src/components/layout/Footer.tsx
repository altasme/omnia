import { Link } from "react-router-dom";
import { FOOTER, ORG } from "../../data/content";
import { getChannels } from "../../lib/cta";
import { Logo } from "./Logo";

export function Footer() {
  const channels = getChannels();
  return (
    <footer className="on-dark bg-emerald text-mint">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 lg:py-20">
        <div className="md:col-span-5">
          <Logo size={72} tone="light" />
          <p className="mt-6 max-w-sm font-serif text-2xl leading-snug text-white">{FOOTER.blurb}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <h2 className="eyebrow !text-mint">Explore</h2>
          <ul className="mt-4 space-y-2">
            {FOOTER.explore.map((n) => <li key={n.to}><Link to={n.to} className="text-white/90 hover:text-mint">{n.label}</Link></li>)}
          </ul>
        </nav>
        <div className="md:col-span-3">
          {channels.length > 0 && (
            <>
              <h2 className="eyebrow !text-mint">Contact</h2>
              <ul className="mt-4 space-y-2">
                {channels.map((c) => <li key={c.id}><a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-white/90 hover:text-mint">{c.label}</a></li>)}
              </ul>
            </>
          )}
          {ORG.address && <p className="mt-6 text-sm text-white/80">{ORG.address}</p>}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className={`container-x flex flex-col gap-3 pt-6 text-sm ${channels.length ? "pb-24 md:pb-6" : "pb-6"} text-mint/90 md:flex-row md:items-center md:justify-between`}>
          <p>&copy; {new Date().getFullYear()} {ORG.legalName ?? ORG.name}. All rights reserved.</p>
          <ul className="flex gap-6">{FOOTER.policies.map((p) => <li key={p.to}><Link to={p.to} className="hover:text-white">{p.label}</Link></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
