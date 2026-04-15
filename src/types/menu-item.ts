/**
 * Types for the WP menu_item CPT (served by WPGraphQL + WPGraphQL for ACF).
 * Backs the /menu page.
 */

export interface MenuItemImage {
  sourceUrl: string;
  altText: string;
}

export interface MenuSectionNode {
  name: string;
  slug: string;
  description: string | null;
  menuOrder?: number | null;
}

export interface MenuItemFields {
  ingredients: string | null;
  featured: boolean | null;
}

export interface MenuItemWP {
  id: string;
  databaseId: number;
  title: string;
  slug: string;
  menuOrder: number | null;
  featuredImage: {
    node: MenuItemImage;
  } | null;
  menuSections: {
    nodes: MenuSectionNode[];
  };
  menuItemFields: MenuItemFields | null;
}

export interface MenuItemsQueryResult {
  foodItems: {
    nodes: MenuItemWP[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface MenuSectionsQueryResult {
  menuSections: {
    nodes: MenuSectionNode[];
  };
}
