import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Product } from "../../data/types";
import { formatPHP } from "../../lib/money";
import { Badge } from "../ui/Badge";
import { Placeholder } from "../ui/Placeholder";
import { CardActionSlot } from "../ui/Slots";

export function ProductCard({ product: p }: { product: Product }) {
  const img = p.images[0];
  return (
    <article className="group flex flex-col">
      <Link to={`/products/${p.slug}`} className="relative block overflow-hidden rounded-brand bg-off-white" aria-label={`View details: ${p.name}`}>
        {img ? <img src={img.url} alt={img.alt} width={800} height={1000} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : <Placeholder name={p.name} />}
        {p.isSample && <span className="absolute left-3 top-3"><Badge tone="dark">Sample</Badge></span>}
      </Link>
      <div className="mt-5 flex flex-1 flex-col">
        {p.category && <p className="eyebrow">{p.category}</p>}
        <h3 className="mt-1.5 text-2xl">{p.name}</h3>
        <p className="mt-2 text-[0.9375rem] text-charcoal/80">{p.shortDescription}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Link to={`/products/${p.slug}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-emerald hover:text-forest">View details <ArrowRight size={16} /></Link>
          {p.priceCentavos != null && <span className="font-serif text-xl text-emerald">{formatPHP(p.priceCentavos)}</span>}
        </div>
        <CardActionSlot product={p} />
      </div>
    </article>
  );
}
