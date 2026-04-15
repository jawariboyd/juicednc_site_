/**
 * Types for the WP Event CPT (served by WPGraphQL + WPGraphQL for ACF).
 * Used across /events, /events/[slug], and the homepage EventsStrip.
 */

export interface EventImage {
  sourceUrl: string;
  altText: string;
}

export interface CategoryAppearance {
  /** Hex string from ACF Color Picker, e.g. "#2d6a4f". */
  color: string | null;
  /** Emoji/text icon, e.g. "🌿". */
  icon: string | null;
}

export interface EventCategory {
  name: string;
  slug: string;
  categoryAppearance?: CategoryAppearance | null;
}

export interface EventFields {
  /** "Monday"…"Sunday". Used when eventDate is null (recurring weekly). */
  dayOfWeek: string | null;
  /** ISO date "YYYY-MM-DD" for one-off events. When set, overrides dayOfWeek. */
  eventDate: string | null;
  startTime: string | null;
  endTime: string | null;
  location: string | null;
  cost: string | null;
  signUpUrl: string | null;
}

export interface Event {
  id: string;
  databaseId: number;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  featuredImage: {
    node: EventImage;
  } | null;
  eventCategories: {
    nodes: EventCategory[];
  };
  eventFields: EventFields | null;
}

export interface EventsQueryResult {
  events: {
    nodes: Event[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface SingleEventQueryResult {
  event: Event | null;
}
