/**
 * StoreEvent — in-store workshops, tastings, and pop-ups.
 * Currently provided via hardcoded data; later swapped for a WP CPT via WPGraphQL.
 */
export type EventTag = "workshop" | "tasting" | "market" | "class" | "walk";

export interface StoreEvent {
  id: string;
  title: string;
  /** ISO date — when the event starts. */
  date: string;
  endDate?: string;
  location: string;
  summary: string;
  tag?: EventTag;
  href?: string;
}
