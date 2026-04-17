/**
 * SEO utilities for the Juiced! site.
 * Provides HTML stripping and JSON-LD structured data builders for Herb and Event schemas.
 */
import type { Herb } from "@/types/herb";
import type { Event } from "@/types/event";
import { formatCadence, normalizeDaysOfWeek } from "@/lib/utils/event-dates";

/**
 * Strips HTML tags from a string — useful for converting WooCommerce/WP rich text
 * fields into plain text for use in <meta description> and Open Graph tags.
 */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").trim();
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

  const days = normalizeDaysOfWeek(fields?.dayOfWeek);
  const whenParts: string[] = [];
  if (fields?.eventDate) whenParts.push(fields.eventDate);
  else if (days.length > 0) whenParts.push(formatCadence(days));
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
  const endDate = isOneOff && fields?.endDate
    ? fields.endTime
      ? `${fields.endDate}T${fields.endTime.length === 5 ? fields.endTime + ":00" : fields.endTime}`
      : fields.endDate
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description,
    image: event.featuredImage?.node.sourceUrl,
    startDate,
    endDate,
    eventSchedule:
      !isOneOff && days.length > 0
        ? {
            "@type": "Schedule",
            repeatFrequency: "P1W",
            byDay: days.map((d) => `https://schema.org/${d}`),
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
