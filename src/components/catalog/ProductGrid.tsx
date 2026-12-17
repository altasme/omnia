import type { Product } from "../../data/types";
import { Reveal } from "../ui/Reveal";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, cols = 3 }: { products: Product[]; cols?: 3 | 4 }) {
  return (
    <ul className={`grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {products.map((p, i) => <li key={p.id}><Reveal delay={(i % 4) * 70}><ProductCard product={p} /></Reveal></li>)}
    </ul>
  );
}
