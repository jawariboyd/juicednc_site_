/**
 * BestSellers — product rail under the collections row.
 * Uses the existing ProductGrid for the actual cards; wraps it with editorial
 * header copy and a "Shop all" link. Sits between CollectionsRow and EventsStrip.
 */
import Link from "next/link";
import type { SimpleProduct } from "@/types/product";
import ProductGrid from "@/components/shop/ProductGrid";

interface Props {
  products: SimpleProduct[];
  connectionError?: string | null;
}

export default function BestSellers({ products, connectionError }: Props) {
  return (
    <section className="bg-brand-cream border-b rule">
      <div className="container mx-auto px-6 py-16 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="eyebrow mb-3 flex items-center gap-3">
              <span className="inline-block w-6 h-px bg-brand-bark/60" />
              What regulars keep buying
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-brand-bark leading-[1.05]">
              Best sellers <span className="italic text-brand-green">this month.</span>
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 max-w-xs">
            <p className="text-sm text-brand-bark/70 leading-relaxed">
              Tried, steeped, and re-ordered — the shelves our neighbors
              can&apos;t seem to stay away from.
            </p>
            <Link
              href="/shop?sort=best-sellers"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-bark border-b-2 border-brand-bark/40 hover:border-brand-green hover:text-brand-green pb-1 transition-colors"
            >
              Shop all best sellers &rarr;
            </Link>
          </div>
        </div>

        {connectionError ? (
          <div className="bg-brand-paper border rule text-brand-bark/80 p-6 text-sm">
            <strong className="text-brand-bark">Can&apos;t reach WordPress.</strong>{" "}
            Make sure LocalWP is running at <code className="font-mono">juicednc.local</code>.
            <br />
            <span className="opacity-60">{connectionError}</span>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </section>
  );
}
