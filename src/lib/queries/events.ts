/**
 * GraphQL queries for the Event custom post type (registered via CPT UI + ACF free).
 * Endpoint: NEXT_PUBLIC_WORDPRESS_API_URL (WPGraphQL + WPGraphQL for ACF)
 *
 * Required WP setup:
 *   - CPT "event" with show_in_graphql, graphql_single_name: "event", graphql_plural_name: "events"
 *   - Taxonomy "event_category" with show_in_graphql, attached to the event CPT
 *   - ACF field group "Event Details" with GraphQL field name "eventFields"
 *     (day_of_week, start_time, end_time, location, cost, signup_url)
 */
import { gql } from "@apollo/client";

/** Reusable fields for event list/card views. */
export const EVENT_CARD_FRAGMENT = gql`
  fragment EventCard on Event {
    id
    databaseId
    title
    slug
    excerpt
    featuredImage {
      node {
        sourceUrl
        altText
      }
    }
    eventCategories {
      nodes {
        name
        slug
        categoryAppearance {
          color
          icon
        }
      }
    }
    eventFields {
      dayOfWeek
      eventDate
      endDate
      startTime
      endTime
      location
      cost
      signUpUrl
      monthlyOrdinals
      showAsAnnouncement
      announcementText
    }
  }
`;

/**
 * Fetch a paginated list of events.
 * Variables: first (Int), after (String)
 */
export const GET_EVENTS = gql`
  ${EVENT_CARD_FRAGMENT}
  query GetEvents($first: Int = 100, $after: String) {
    events(first: $first, after: $after) {
      nodes {
        ...EventCard
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Fetch a single event by slug for the detail page.
 * Variables: slug (ID!)
 */
export const GET_EVENT = gql`
  query GetEvent($slug: ID!) {
    event(id: $slug, idType: SLUG) {
      id
      databaseId
      title
      slug
      content
      excerpt
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
      eventCategories {
        nodes {
          name
          slug
          categoryAppearance {
            color
            icon
          }
        }
      }
      eventFields {
        dayOfWeek
        eventDate
        endDate
        startTime
        endTime
        location
        cost
        signUpUrl
        monthlyOrdinals
        showAsAnnouncement
        announcementText
      }
    }
  }
`;

/**
 * Fetch all event categories for the filter bar.
 */
export const GET_EVENT_CATEGORIES = gql`
  query GetEventCategories {
    eventCategories(where: { hideEmpty: true }) {
      nodes {
        name
        slug
        count
        categoryAppearance {
          color
          icon
        }
      }
    }
  }
`;

/**
 * Fetch all event slugs for generateStaticParams() at build time.
 */
export const GET_ALL_EVENT_SLUGS = gql`
  query GetAllEventSlugs {
    events(first: 200) {
      nodes {
        slug
      }
    }
  }
`;
