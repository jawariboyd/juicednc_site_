/**
 * GraphQL queries and fragments for WooCommerce products.
 * GET_PRODUCT is the full detail query — includes gallery, upsells,
 * related, reviews, ratings, and the ACF "Product Details" group.
 */
import { gql } from "@apollo/client";

// Fragment shared across list and detail views
export const PRODUCT_CARD_FRAGMENT = gql`
  fragment ProductCard on SimpleProduct {
    id
    databaseId
    name
    slug
    shortDescription
    price
    regularPrice
    salePrice
    stockStatus
    image {
      sourceUrl
      altText
    }
    productCategories {
      nodes {
        name
        slug
      }
    }
  }
`;

export const GET_PRODUCTS = gql`
  ${PRODUCT_CARD_FRAGMENT}
  query GetProducts($first: Int = 24, $after: String, $category: String) {
    products(
      first: $first
      after: $after
      where: { category: $category, status: "publish", type: SIMPLE }
    ) {
      nodes {
        ...ProductCard
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

export const GET_PRODUCT = gql`
  ${PRODUCT_CARD_FRAGMENT}
  query GetProduct($slug: ID!) {
    product(id: $slug, idType: SLUG) {
      id
      databaseId
      name
      slug
      description
      shortDescription
      image {
        sourceUrl
        altText
      }
      productCategories {
        nodes {
          name
          slug
        }
      }
      ... on SimpleProduct {
        price
        regularPrice
        salePrice
        stockStatus
        stockQuantity
        averageRating
        reviewCount
        galleryImages {
          nodes {
            id
            sourceUrl
            altText
          }
        }
        upsell {
          nodes {
            ...ProductCard
          }
        }
        related {
          nodes {
            ...ProductCard
          }
        }
        reviews {
          edges {
            rating
            node {
              id
              date
              content
              author {
                node {
                  name
                }
              }
            }
          }
        }
        productDetails {
          howToUse
          benefits
          ingredients {
            nodes {
              ... on Herb {
                id
                title
                slug
                featuredImage {
                  node {
                    sourceUrl
                    altText
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_PRODUCT_CATEGORIES = gql`
  query GetProductCategories {
    productCategories(where: { hideEmpty: true }) {
      nodes {
        name
        slug
        count
      }
    }
  }
`;

export const GET_ALL_PRODUCT_SLUGS = gql`
  query GetAllProductSlugs {
    products(first: 100, where: { status: "publish" }) {
      nodes {
        slug
      }
    }
  }
`;
