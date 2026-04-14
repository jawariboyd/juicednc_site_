/**
 * ProductDetail — full product detail layout for the /product/[slug] page.
 * Server component: composes PriceDisplay, StockBadge (server), and
 * AddToCartButton (client island) into a two-column product page layout.
 */
import Image from "next/image";
import type { SimpleProduct } from "@/types/product";
import PriceDisplay from "./PriceDisplay";
import StockBadge from "./StockBadge";
import AddToCartButton from "./AddToCartButton";

interface ProductDetailProps {
  product: SimpleProduct;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  return (
    <div className="container mx-auto px-4 py-16 md:py-20 max-w-6xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-start">
        {/* Product image */}
        <div className="relative aspect-square bg-brand-cream rounded-sm overflow-hidden border border-brand-bark/15">
          {product.image ? (
            <Image
              src={product.image.sourceUrl}
              alt={product.image.altText || product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-brand-bark/50 text-sm">
              No image available
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="space-y-6">
          {/* Categories */}
          {product.productCategories.nodes.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {product.productCategories.nodes.map((cat) => (
                <span key={cat.slug} className="eyebrow">
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          {/* Name */}
          <h1 className="font-display text-4xl md:text-5xl leading-[1.05] text-brand-bark">
            {product.name}
          </h1>

          {/* Price + stock */}
          <div className="flex items-center gap-4">
            <PriceDisplay
              price={product.price}
              regularPrice={product.regularPrice}
              salePrice={product.salePrice}
              size="lg"
            />
            <StockBadge
              status={product.stockStatus}
              quantity={product.stockQuantity}
            />
          </div>

          {/* Short description */}
          {product.shortDescription && (
            <div
              className="text-brand-ink/80 leading-relaxed prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: product.shortDescription }}
            />
          )}

          {/* Add to cart */}
          <AddToCartButton
            productId={product.databaseId}
            productName={product.name}
            stockStatus={product.stockStatus}
          />

          {/* Full description */}
          {product.description && (
            <div className="border-t rule pt-6">
              <p className="eyebrow mb-3">Description</p>
              <div
                className="text-brand-ink/80 leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
