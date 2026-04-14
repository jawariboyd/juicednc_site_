/**
 * Formatting utilities for display values used across the Juiced! storefront.
 *
 * WooCommerce returns prices as HTML strings (e.g. "<span>$12.99</span>") —
 * always use formatPrice() before rendering price values.
 */

/**
 * Strips HTML tags from a WooCommerce price string and returns plain text.
 * Example: "<span class='woocommerce-Price-amount'>$12.99</span>" → "$12.99"
 */
export function formatPrice(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/<[^>]*>/g, "").trim();
}

/**
 * Returns a human-readable stock status label.
 */
export function formatStockStatus(
  status: "IN_STOCK" | "OUT_OF_STOCK" | "ON_BACKORDER"
): string {
  switch (status) {
    case "IN_STOCK":
      return "In Stock";
    case "OUT_OF_STOCK":
      return "Out of Stock";
    case "ON_BACKORDER":
      return "On Backorder";
    default:
      return status;
  }
}

/**
 * Strips HTML tags from a string and truncates it to the given character limit.
 * Appends "…" if the text was truncated. Useful for meta descriptions and card excerpts.
 */
export function truncate(html: string | null | undefined, maxLength: number): string {
  if (!html) return "";
  const text = html.replace(/<[^>]*>/g, "").trim();
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "\u2026";
}

/**
 * Formats an ISO 8601 date string to a human-readable format.
 * Example: "2026-04-14T00:00:00Z" → "April 14, 2026"
 */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
