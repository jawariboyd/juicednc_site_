/**
 * Types for the WP site_announcement CPT (served by WPGraphQL + WPGraphQL for ACF).
 * Consumed by the header utility strip to pick a scheduled announcement.
 */

export interface SiteAnnouncementFields {
  /** "YYYY-MM-DD" — one-off announcement. Takes priority over dayOfWeek. */
  eventDate: string | null;
  /** "YYYY-MM-DD" — optional end of a multi-day one-off. Blank = single day. */
  endDate: string | null;
  /** "Sunday"…"Saturday" — recurring weekly. */
  dayOfWeek: string | null;
  /** "HH:MM" or "HH:MM:SS". Null = from start of day. */
  startTime: string | null;
  /** "HH:MM" or "HH:MM:SS". Null = through end of day. */
  endTime: string | null;
}

export interface SiteAnnouncement {
  id: string;
  title: string;
  menuOrder: number | null;
  siteAnnouncementFields: SiteAnnouncementFields | null;
}

export interface SiteAnnouncementsQueryResult {
  siteAnnouncements: {
    nodes: SiteAnnouncement[];
  };
}
