import { Link } from "react-router-dom";
import { FOOTER, ORG } from "../../data/content";
import { getChannels } from "../../lib/cta";
import { Logo } from "./Logo";

const col = "text-white/90 hover:text-mint";
export function Footer() {
  const channels = getChannels();
  return (
    <footer className="on-dark bg-emerald text-mint">
      <div className="container-x grid gap-12 border-t border-mint/30 py-16 md:grid-cols-12 lg:py-20">
        <div className="md:col-span-5">
          <Logo size={72} tone="light" />
          <p className="mt-6 max-w-sm font-display text-3xl leading-tight text-white">{FOOTER.blurb}</p>
        </div>
        <nav aria-label="Shop and company" className="grid grid-cols-2 gap-8 md:col-span-4 md:col-start-7">
          <div>
            <h2 className="font-sans text-sm font-semibold text-mint">Shop</h2>
            <ul className="mt-4 space-y-2"><li><Link to="/products" className={col}>All products</Link></li><li><Link to="/cart" className={col}>Your cart</Link></li><li><Link to="/checkout" className={col}>Checkout</Link></li></ul>
          </div>
          <div>
            <h2 className="font-sans text-sm font-semibold text-mint">Omnia</h2>
            <ul className="mt-4 space-y-2">{FOOTER.explore.filter((n) => n.to !== "/products" && n.to !== "/").map((n) => <li key={n.to}><Link to={n.to} className={col}>{n.label}</Link></li>)}</ul>
          </div>
        </nav>
        <div className="md:col-span-2">
          {channels.length > 0 && (<>
            <h2 className="font-sans text-sm font-semibold text-mint">Order and contact</h2>
            <ul className="mt-4 space-y-2">{channels.map((c) => <li key={c.id}><a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={col}>{c.label}</a></li>)}</ul>
          </>)}
          {ORG.address && <p className="mt-6 text-sm text-white/80">{ORG.address}</p>}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className={`container-x flex flex-col gap-3 pt-6 text-sm text-mint/90 md:flex-row md:items-center md:justify-between ${channels.length ? "pb-24 md:pb-6" : "pb-6"}`}>
          <p>&copy; {new Date().getFullYear()} {ORG.legalName ?? ORG.name}. Prices in Philippine pesos.</p>
          <ul className="flex gap-6">{FOOTER.policies.map((p) => <li key={p.to}><Link to={p.to} className="hover:text-white">{p.label}</Link></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
