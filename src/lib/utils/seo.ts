/**
 * SEO utilities for the Juiced! storefront.
 * Provides HTML stripping, JSON-LD structured data builders for Product and herb Article schemas.
 */
import type { SimpleProduct } from "@/types/product";
import type { Herb } from "@/types/herb";
import type { Event } from "@/types/event";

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

/**
 * Builds a JSON-LD Event object for in-store events.
 * Two shapes supported:
 *   - One-off (eventFields.eventDate set): emits `startDate` as ISO 8601.
 *   - Recurring weekly (dayOfWeek set, no eventDate): emits `eventSchedule`
 *     with P1W repeat frequency and byDay set to the matching schema.org day.
 */
export function buildEventJsonLd(event: Event): object {
  const fields = event.eventFields;
  const isOneOff = Boolean(fields?.eventDate);

  const whenParts: string[] = [];
  if (fields?.eventDate) whenParts.push(fields.eventDate);
  else if (fields?.dayOfWeek) whenParts.push(`Every ${fields.dayOfWeek}`);
  if (fields?.startTime) whenParts.push(fields.startTime);
  const when = whenParts.join(" at ");
  const baseDescription = stripHtml(event.excerpt);
  const description = when ? `${when}. ${baseDescription}`.trim() : baseDescription;

  // Combine date + time into an ISO 8601 string (local time, no TZ offset).
  const startDate = isOneOff && fields?.eventDate
    ? fields.startTime
      ? `${fields.eventDate}T${fields.startTime.length === 5 ? fields.startTime + ":00" : fields.startTime}`
      : fields.eventDate
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description,
    image: event.featuredImage?.node.sourceUrl,
    startDate,
    eventSchedule:
      !isOneOff && fields?.dayOfWeek
        ? {
            "@type": "Schedule",
            repeatFrequency: "P1W",
            byDay: `https://schema.org/${fields.dayOfWeek}`,
          }
        : undefined,
    location: fields?.location
      ? {
          "@type": "Place",
          name: fields.location,
        }
      : undefined,
    offers: fields?.cost
      ? {
          "@type": "Offer",
          price: fields.cost,
          url: fields.signUpUrl ?? undefined,
        }
      : undefined,
  };
}
