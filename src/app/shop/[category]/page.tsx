/**
 * Shop category page — `/shop/[category]` (e.g. /shop/teas).
 * Server component. Pre-applies the category slug from the URL to the GET_PRODUCTS
 * query, then renders the same grid + filter UI as the bare /shop page so the
 * user can switch categories without being kicked back to /shop.
 *
 * Returns notFound() when the slug doesn't match any published product category.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCTS, GET_PRODUCT_CATEGORIES } from "@/lib/queries/products";
import type { ProductsQueryResult } from "@/types/product";
import ProductGrid from "@/components/shop/ProductGrid";
import CategoryFilter from "@/components/shop/CategoryFilter";

export const revalidate = 60;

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

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const result = await getClient().query<ProductCategoriesResult>({
    query: GET_PRODUCT_CATEGORIES,
  });
  const match = result.data?.productCategories.nodes.find(
    (c) => c.slug === category,
  );
  if (!match) return { title: "Shop" };
  return {
    title: match.name,
    description: `Browse ${match.name} at Juiced!`,
  };
}

export default async function ShopCategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;

  const [productsResult, categoriesResult] = await Promise.all([
    getClient().query<ProductsQueryResult>({
      query: GET_PRODUCTS,
      variables: { first: 24, category },
    }),
    getClient().query<ProductCategoriesResult>({
      query: GET_PRODUCT_CATEGORIES,
    }),
  ]);

  const categories = categoriesResult.data?.productCategories.nodes ?? [];
  const matchedCategory = categories.find((c) => c.slug === category);

  if (!matchedCategory) notFound();

  const products = productsResult.data?.products.nodes ?? [];

  return (
    <div className="container mx-auto px-4 py-16 md:py-20 max-w-7xl">
      <header className="mb-12 md:mb-16">
        <p className="eyebrow mb-3">The Shop</p>
        <h1 className="font-display text-5xl md:text-6xl text-brand-bark leading-[1.02] max-w-3xl">
          {matchedCategory.name}
        </h1>
        <div className="border-t rule mt-10" />
      </header>

      <div className="mb-10">
        <CategoryFilter categories={categories} activeCategory={category} />
      </div>

      <ProductGrid products={products} />
    </div>
  );
}
