/**
 * GraphQL query for the site_announcement Custom Post Type.
 * Endpoint: NEXT_PUBLIC_WORDPRESS_API_URL (WPGraphQL + WPGraphQL for ACF)
 *
 * Required WP setup:
 *   - CPT "site_announcement" with show_in_graphql,
 *     graphql_single_name: "siteAnnouncement",
 *     graphql_plural_name: "siteAnnouncements",
 *     supports: ['title', 'page-attributes'] (page-attributes enables menu_order
 *     for drag-reorder in admin — lower menu_order wins when two windows overlap).
 *   - ACF field group "Announcement Schedule" attached to the CPT with
 *     Show in GraphQL ✓ and GraphQL field name "siteAnnouncementFields":
 *       - event_date (Date Picker, optional, "YYYY-MM-DD") — start date, or the
 *         single date for a one-day run
 *       - end_date (Date Picker, optional, "YYYY-MM-DD") — inclusive end of a
 *         multi-day one-off. Blank = single day. Ignored unless event_date set.
 *       - day_of_week (Select, optional, Sunday…Saturday)
 *       - start_time (Time Picker, optional, "HH:MM:SS")
 *       - end_time (Time Picker, optional, "HH:MM:SS")
 *     All fields Show in GraphQL ✓.
 *
 * Empty schedule fields mean "always on" — use that for the evergreen default.
 * The Next.js header picks the first announcement whose window matches the
 * current moment in America/New_York; otherwise it falls back to
 * siteSettings.headerAnnouncement.
 */
import { gql } from "@apollo/client";

export const GET_SITE_ANNOUNCEMENTS = gql`
  query GetSiteAnnouncements {
    siteAnnouncements(
      first: 50
      where: { orderby: [{ field: MENU_ORDER, order: ASC }] }
    ) {
      nodes {
        id
        title
        menuOrder
        siteAnnouncementFields {
          eventDate
          endDate
          dayOfWeek
          startTime
          endTime
        }
      }
    }
  }
`;
