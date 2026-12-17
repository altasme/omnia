import { Link } from "react-router-dom";
import type { Product } from "../../data/types";
import { formatPHP } from "../../lib/money";
import { Badge } from "../ui/Badge";
import { Placeholder } from "../ui/Placeholder";
import { CardActionSlot } from "../ui/Slots";

export function ProductCard({ product: p }: { product: Product }) {
  const img = p.images[0];
  return (
    <article className="group flex h-full flex-col">
      <Link to={`/products/${p.slug}`} className="relative block overflow-hidden rounded-brand bg-off-white" aria-label={`View details: ${p.name}`}>
        {img ? <img src={img.url} alt={img.alt} width={800} height={1000} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <Placeholder name={p.name} />}
        {p.isSample && <span className="absolute left-3 top-3"><Badge tone="dark">Sample</Badge></span>}
      </Link>
      <div className="mt-4 flex flex-1 flex-col">
        {p.category && <p className="text-sm text-forest">{p.category}</p>}
        <h3 className="mt-0.5"><Link to={`/products/${p.slug}`} className="hover:text-forest">{p.name}</Link></h3>
        <p className="mt-2 line-clamp-2 text-[0.9375rem] text-charcoal/80">{p.shortDescription}</p>
        <p className="price mt-auto pt-4 text-2xl">{p.priceCentavos != null ? formatPHP(p.priceCentavos) : <span className="text-base font-sans font-medium text-charcoal/80">Price on request</span>}</p>
        <CardActionSlot product={p} />
      </div>
    </article>
  );
}
