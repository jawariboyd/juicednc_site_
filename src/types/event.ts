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
  /**
   * One or more of "Monday"…"Sunday" — the weekdays a recurring event runs on.
   * Used when `eventDate` is null. ACF returns this from a Checkbox field so a
   * single-day event is `["Monday"]` and an MWF event is `["Monday","Wednesday","Friday"]`.
   */
  dayOfWeek: string[] | null;
  /** ISO date "YYYY-MM-DD" for one-off events. When set, overrides dayOfWeek. */
  eventDate: string | null;
  /**
   * ISO date "YYYY-MM-DD" — inclusive end of a multi-day one-off event.
   * Blank = single-day. Ignored unless eventDate is set.
   */
  endDate: string | null;
  startTime: string | null;
  endTime: string | null;
  location: string | null;
  cost: string | null;
  signUpUrl: string | null;
  /**
   * Ordinal positions within a month when the recurrence fires, e.g. ["1","3"]
   * for 1st + 3rd day_of_week. Null / empty means every occurrence of
   * day_of_week. "last" means the final occurrence in the month.
   */
  monthlyOrdinals: string[] | null;
  /** When true, this event also drives a rotating header announcement. */
  showAsAnnouncement: boolean | null;
  /** Override copy for the header banner. Blank → use event title. */
  announcementText: string | null;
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
