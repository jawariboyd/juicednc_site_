/**
 * GraphQL queries for the menu_item CPT (registered via PHP custom code).
 * Endpoint: NEXT_PUBLIC_WORDPRESS_API_URL (WPGraphQL + WPGraphQL for ACF)
 *
 * Required WP setup:
 *   - CPT "menu_item" with show_in_graphql, graphql_single_name: "foodItem",
 *     graphql_plural_name: "foodItems". The "menuItem" name collides with
 *     WPGraphQL's built-in Nav Menu type, hence the "food" alias.
 *     Supports page-attributes for menu_order.
 *   - Taxonomy "menu_section" with show_in_graphql, attached to menu_item.
 *   - ACF field group "Menu Item Details" with GraphQL field name "menuItemFields"
 *     containing the `ingredients` field (Textarea).
 */
import { gql } from "@apollo/client";

/**
 * Fetch all menu items with their section(s) and ACF ingredient text.
 * Ordered by menu_order (WP page-attributes drag-reorder) then title.
 */
export const GET_MENU_ITEMS = gql`
  query GetMenuItems {
    foodItems(first: 200, where: { orderby: [{ field: MENU_ORDER, order: ASC }] }) {
      nodes {
        id
        databaseId
        title
        slug
        menuOrder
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
          featured
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Fetch all menu sections for deterministic section ordering on the page.
 * Sections with zero items are hidden via hideEmpty.
 */
export const GET_MENU_SECTIONS = gql`
  query GetMenuSections {
    menuSections(where: { hideEmpty: true }) {
      nodes {
        name
        slug
        description
      }
    }
  }
`;
