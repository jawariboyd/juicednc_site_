/**
 * RelatedProducts — "You may also like" grid.
 * Merges WooGraphQL upsells first, falls back to `related.nodes` (same-category
 * auto-computed by Woo), dedupes by id, excludes the current product, and
 * caps the display to 4 cards. Hides entirely if there are no matches.
 */
import type { SimpleProduct } from "@/types/product";
import ProductCard from "./ProductCard";

interface RelatedProductsProps {
  upsells: SimpleProduct[];
  related: SimpleProduct[];
  currentProductId: string;
  max?: number;
}

export default function RelatedProducts({
  upsells,
  related,
  currentProductId,
  max = 4,
}: RelatedProductsProps) {
  const seen = new Set<string>([currentProductId]);
  const merged: SimpleProduct[] = [];

  for (const p of [...upsells, ...related]) {
    if (merged.length >= max) break;
    if (!p?.id || seen.has(p.id)) continue;
    seen.add(p.id);
    merged.push(p);
  }

  if (merged.length === 0) return null;

  return (
    <section className="mt-20 md:mt-24">
      <h2 className="font-display text-3xl md:text-4xl text-brand-bark text-center mb-10">
        You may also like
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {merged.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
