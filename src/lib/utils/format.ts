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

/**
 * Formats a date-only string (YYYY-MM-DD, from ACF's Date Picker with return format Y-m-d)
 * as a human-readable date in the local timezone. Avoids the UTC-midnight off-by-one
 * bug you get from `new Date("2026-05-10")`.
 * Example: "2026-05-10" → "May 10, 2026"
 */
export function formatDateOnly(iso: string | null | undefined): string {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!match) return iso;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Formats a 24-hour time string (from ACF's Time Picker, e.g. "18:00:00" or "18:00")
 * into a human-readable 12-hour format, e.g. "6:00 PM". Returns the input unchanged
 * if it can't be parsed.
 */
export function formatTime(raw: string | null | undefined): string {
  if (!raw) return "";
  const match = /^(\d{1,2}):(\d{2})/.exec(raw.trim());
  if (!match) return raw;
  const hour24 = parseInt(match[1], 10);
  const minutes = match[2];
  if (Number.isNaN(hour24) || hour24 < 0 || hour24 > 23) return raw;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minutes} ${period}`;
}
