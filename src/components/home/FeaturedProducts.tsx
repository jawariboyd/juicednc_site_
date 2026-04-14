/**
 * FeaturedProducts — homepage product rail wrapper.
 * Composes the existing ProductGrid with an editorial header.
 */
import Link from "next/link";
import type { SimpleProduct } from "@/types/product";
import ProductGrid from "@/components/shop/ProductGrid";

interface Props {
  products: SimpleProduct[];
  connectionError?: string | null;
}

export default function FeaturedProducts({ products, connectionError }: Props) {
  return (
    <section className="border-b rule bg-brand-paper">
      <div className="container mx-auto px-6 py-20 md:py-28">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="eyebrow mb-3 flex items-center gap-3">
              <span className="inline-block w-6 h-px bg-brand-bark/60" />
              On the shelves
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-brand-bark leading-[1.05] max-w-xl">
              Freshly stocked —<br />
              <span className="italic text-brand-green">small batches, honest prices.</span>
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 max-w-xs">
            <p className="text-sm text-brand-bark/70 leading-relaxed">
              Hand-picked this week from the front room. Limited runs — when
              it&apos;s gone, it&apos;s gone.
            </p>
            <Link
              href="/shop"
              className="text-sm font-medium uppercase tracking-[0.14em] text-brand-bark border-b-2 border-brand-bark/40 hover:border-brand-green hover:text-brand-green pb-1 transition-colors"
            >
              Shop everything &rarr;
            </Link>
          </div>
        </div>

        {connectionError ? (
          <div className="bg-brand-cream border rule text-brand-bark/80 p-6 text-sm">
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
