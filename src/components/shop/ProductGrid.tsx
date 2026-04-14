/**
 * ProductGrid — renders a responsive grid of ProductCard components.
 * Server component: maps over a list of products and delegates rendering to ProductCard.
 * Passes priority=true to the first 4 cards to optimize LCP image loading.
 */
import type { SimpleProduct } from "@/types/product";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: SimpleProduct[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="eyebrow mb-2">Empty shelf</p>
        <p className="font-display text-2xl text-brand-bark">No products found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
