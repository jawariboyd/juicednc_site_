/**
 * Site-wide search queries. Uses WPGraphQL's `where: { search: $term }` filter,
 * which performs a LIKE match against post title/content/excerpt server-side.
 *
 * One combined query is sent so a single network round-trip returns results
 * across herbs, menu items, and events. Each list is capped at `first: 20` —
 * plenty for a site search and keeps the payload small.
 */
import { gql } from "@apollo/client";

export const GLOBAL_SEARCH = gql`
  query GlobalSearch($term: String!) {
    herbs(first: 20, where: { search: $term }) {
      nodes {
        id
        title
        slug
        excerpt
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        herbFields {
          latinName
        }
      }
    }
    foodItems(first: 20, where: { search: $term }) {
      nodes {
        id
        title
        slug
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        menuSections {
          nodes {
            name
            slug
          }
        }
        menuItemFields {
          ingredients
        }
      }
    }
    events(first: 20, where: { search: $term }) {
      nodes {
        id
        title
        slug
        excerpt
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        eventFields {
          dayOfWeek
          startTime
          location
        }
      }
    }
  }
`;

export interface SearchResultImage {
  sourceUrl: string;
  altText: string;
}

export interface HerbSearchResult {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: { node: SearchResultImage } | null;
  herbFields: { latinName: string | null } | null;
}

export interface MenuItemSearchResult {
  id: string;
  title: string;
  slug: string;
  featuredImage: { node: SearchResultImage } | null;
  menuSections: { nodes: Array<{ name: string; slug: string }> };
  menuItemFields: { ingredients: string | null } | null;
}

export interface EventSearchResult {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: { node: SearchResultImage } | null;
  eventFields: {
    dayOfWeek: string[] | null;
    startTime: string | null;
    location: string | null;
  } | null;
}

export interface GlobalSearchResult {
  herbs: { nodes: HerbSearchResult[] };
  foodItems: { nodes: MenuItemSearchResult[] };
  events: { nodes: EventSearchResult[] };
}
