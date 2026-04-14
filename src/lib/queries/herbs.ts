/**
 * GraphQL queries for the Herb Library custom post type (registered via juiced-cpt plugin).
 * Endpoint: NEXT_PUBLIC_WORDPRESS_API_URL (WPGraphQL + WPGraphQL for ACF)
 *
 * Note on schema quirks:
 * - Post status must be the enum value `PUBLISH` (no quotes) — not the string "publish"
 * - Category filtering uses the `taxQuery` input for custom taxonomies
 */
import { gql } from "@apollo/client";

/** Reusable fields for herb list/card views. Excludes heavy ACF fields for performance. */
export const HERB_CARD_FRAGMENT = gql`
  fragment HerbCard on Herb {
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
    herbCategories {
      nodes {
        name
        slug
      }
    }
    herbFields {
      latinName
      origin
      preparationMethods
    }
  }
`;

/**
 * Fetch a paginated list of herbs.
 * Variables: first (Int), after (String)
 * Note: Category filtering is handled client-side after fetching all herbs,
 * since the herbCategoryName filter is not available in the current schema.
 */
export const GET_HERBS = gql`
  ${HERB_CARD_FRAGMENT}
  query GetHerbs($first: Int = 50, $after: String) {
    herbs(first: $first, after: $after) {
      nodes {
        ...HerbCard
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Fetch a single herb by slug for the detail page.
 * Variables: slug (ID!)
 */
export const GET_HERB = gql`
  query GetHerb($slug: ID!) {
    herb(id: $slug, idType: SLUG) {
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
      herbCategories {
        nodes {
          name
          slug
        }
      }
      herbFields {
        latinName
        benefits
        usageNotes
        cautions
        preparationMethods
        origin
        relatedProducts {
          nodes {
            ... on Product {
              name
              slug
            }
          }
        }
      }
    }
  }
`;

/**
 * Fetch all herb categories for the filter bar.
 * Uses hideEmpty: true to exclude categories with no published herbs.
 */
export const GET_HERB_CATEGORIES = gql`
  query GetHerbCategories {
    herbCategories(where: { hideEmpty: true }) {
      nodes {
        name
        slug
        count
      }
    }
  }
`;

/**
 * Fetch all herb slugs for generateStaticParams() at build time.
 * Returns only slugs — keeps the build-time query lean.
 */
export const GET_ALL_HERB_SLUGS = gql`
  query GetAllHerbSlugs {
    herbs(first: 200) {
      nodes {
        slug
      }
    }
  }
`;
