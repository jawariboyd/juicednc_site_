/**
 * ProductCard — displays a product thumbnail in grid and listing views.
 * Server component: renders product image, name, and price as static HTML.
 * Links to the product detail page at /product/[slug].
 * Pass priority=true for above-the-fold cards (first ~4) to optimize LCP.
 */
import Image from "next/image";
import Link from "next/link";
import type { SimpleProduct } from "@/types/product";
import PriceDisplay from "./PriceDisplay";
import StockBadge from "./StockBadge";
import QuickAddButton from "./QuickAddButton";

interface ProductCardProps {
  product: SimpleProduct;
  /** Set to true for the first ~4 cards in a grid to prioritize LCP image loading. */
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const isOnSale = Boolean(product.salePrice);

  return (
    <article className="group flex flex-col rounded-2xl overflow-hidden border border-brand-bark/15 bg-white transition-colors">
      {/* Product image */}
      <div className="relative aspect-square bg-stone-50 overflow-hidden">
        <Link
          href={`/product/${product.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="block absolute inset-0"
        >
          {product.image ? (
            <Image
              src={product.image.sourceUrl}
              alt={product.image.altText || product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-brand-bark/40 text-sm">
              No image
            </div>
          )}
        </Link>
        {isOnSale && (
          <span className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-brand-gold text-white text-sm font-bold tracking-[0.18em] uppercase rounded-md shadow-md pointer-events-none">
            Sale
          </span>
        )}
        <QuickAddButton
          productId={product.databaseId}
          productName={product.name}
          stockStatus={product.stockStatus}
        />
      </div>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Category tags */}
        {product.productCategories.nodes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {product.productCategories.nodes.slice(0, 2).map((cat) => (
              <span key={cat.slug} className="eyebrow text-[0.62rem]">
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {/* Product name */}
        <Link
          href={`/product/${product.slug}`}
          className="font-display text-lg leading-snug text-brand-bark hover:text-brand-green transition-colors line-clamp-2"
        >
          {product.name}
        </Link>

        {/* Price + stock */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <PriceDisplay
            price={product.price}
            regularPrice={product.regularPrice}
            salePrice={product.salePrice}
            size="sm"
          />
          <StockBadge
            status={product.stockStatus}
            quantity={product.stockQuantity}
          />
        </div>
      </div>
    </article>
  );
}
