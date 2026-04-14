/**
 * Shop page — displays all published products with optional category filtering.
 * Server component: fetches products and categories in parallel on the server,
 * passes them to client islands (CategoryFilter) and server components (ProductGrid).
 * Filtered via ?category= search param; the active category drives the GraphQL variable.
 */
import type { Metadata } from "next";
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCTS, GET_PRODUCT_CATEGORIES } from "@/lib/queries/products";
import type { ProductsQueryResult } from "@/types/product";
import ProductGrid from "@/components/shop/ProductGrid";
import CategoryFilter from "@/components/shop/CategoryFilter";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse all herbs, teas, and supplements at Juiced!",
};

interface ProductCategory {
  name: string;
  slug: string;
  count: number;
}

interface ProductCategoriesResult {
  productCategories: {
    nodes: ProductCategory[];
  };
}

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  // Next.js 15: searchParams is a Promise — must be awaited before use
  const { category } = await searchParams;

  const [productsResult, categoriesResult] = await Promise.all([
    getClient().query<ProductsQueryResult>({
      query: GET_PRODUCTS,
      variables: { first: 24, category: category ?? null },
    }),
    getClient().query<ProductCategoriesResult>({
      query: GET_PRODUCT_CATEGORIES,
    }),
  ]);

  const products = productsResult.data?.products.nodes ?? [];
  const categories = categoriesResult.data?.productCategories.nodes ?? [];

  return (
    <div className="container mx-auto px-4 py-16 md:py-20 max-w-7xl">
      {/* Editorial page header */}
      <header className="mb-12 md:mb-16">
        <p className="eyebrow mb-3">The Shop</p>
        <h1 className="font-display text-5xl md:text-6xl text-brand-bark leading-[1.02] max-w-3xl">
          Herbs, teas &amp; everyday remedies.
        </h1>
        <div className="border-t rule mt-10" />
      </header>

      {/* Category filter */}
      {categories.length > 0 && (
        <div className="mb-10">
          <CategoryFilter
            categories={categories}
            activeCategory={category ?? null}
          />
        </div>
      )}

      {/* Product grid */}
      <ProductGrid products={products} />
    </div>
  );
}
