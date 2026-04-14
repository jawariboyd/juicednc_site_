/**
 * Product detail page — statically generated at build time via generateStaticParams,
 * then revalidated every 60 seconds (ISR). Calls notFound() if the slug is unknown.
 * Renders the full ProductDetail layout and injects JSON-LD Product structured data.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCT, GET_ALL_PRODUCT_SLUGS } from "@/lib/queries/products";
import type { SingleProductQueryResult, ProductsQueryResult } from "@/types/product";
import ProductDetail from "@/components/shop/ProductDetail";
import { stripHtml, buildProductJsonLd } from "@/lib/utils/seo";

export const revalidate = 60;

/** Pre-build all published product pages at build time. */
export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const result = await getClient().query<ProductsQueryResult>({
    query: GET_ALL_PRODUCT_SLUGS,
  });
  return (result.data?.products.nodes ?? []).map((p) => ({ slug: p.slug }));
}

/** Dynamic Open Graph metadata per product. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  // Next.js 15: params is a Promise — must be awaited
  const { slug } = await params;

  const result = await getClient().query<SingleProductQueryResult>({
    query: GET_PRODUCT,
    variables: { slug },
  });

  const product = result.data?.product;
  if (!product) return { title: "Product Not Found" };

  const description = stripHtml(product.shortDescription || product.description).slice(0, 155);

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.image
        ? [{ url: product.image.sourceUrl, alt: product.image.altText }]
        : [],
    },
  };
}

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  // Next.js 15: params is a Promise — must be awaited
  const { slug } = await params;

  const result = await getClient().query<SingleProductQueryResult>({
    query: GET_PRODUCT,
    variables: { slug },
  });

  const product = result.data?.product;
  if (!product) notFound();

  const jsonLd = buildProductJsonLd(product);

  return (
    <>
      {/* JSON-LD structured data for search engine rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} />
    </>
  );
}
