/**
 * SEO utilities for the Juiced! storefront.
 * Provides HTML stripping, JSON-LD structured data builders for Product and herb Article schemas.
 */
import type { SimpleProduct } from "@/types/product";
import type { Herb } from "@/types/herb";

/**
 * Strips HTML tags from a string — useful for converting WooCommerce/WP rich text
 * fields into plain text for use in <meta description> and Open Graph tags.
 */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").trim();
}

/**
 * Builds a JSON-LD Product structured data object for a WooCommerce product.
 * Render this in a <script type="application/ld+json"> tag on product detail pages
 * to improve search engine rich results.
 */
export function buildProductJsonLd(product: SimpleProduct): object {
  const price = stripHtml(product.price);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: stripHtml(product.shortDescription || product.description),
    image: product.image?.sourceUrl,
    sku: String(product.databaseId),
    offers: {
      "@type": "Offer",
      price: price.replace(/[^0-9.]/g, ""),
      priceCurrency: "USD",
      availability:
        product.stockStatus === "IN_STOCK"
          ? "https://schema.org/InStock"
          : product.stockStatus === "ON_BACKORDER"
          ? "https://schema.org/BackOrder"
          : "https://schema.org/OutOfStock",
    },
  };
}

/**
 * Builds a JSON-LD Article structured data object for a Herb Library entry.
 * Render this in a <script type="application/ld+json"> tag on herb detail pages.
 */
export function buildHerbJsonLd(herb: Herb): object {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: herb.title,
    description: stripHtml(herb.excerpt),
    image: herb.featuredImage?.node.sourceUrl,
    about: {
      "@type": "Thing",
      name: herb.herbFields?.latinName ?? herb.title,
    },
  };
}
