import type { Product } from "../../data/types";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, cols = 3 }: { products: Product[]; cols?: 3 | 4 }) {
  return (
    <ul className={`grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
    </ul>
  );
}
