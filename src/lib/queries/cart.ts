import { gql } from "@apollo/client";

const CART_FIELDS = gql`
  fragment CartFields on Cart {
    subtotal
    total
    shippingTotal
    contents {
      itemCount
      nodes {
        key
        quantity
        total
        product {
          node {
            name
            slug
            image {
              sourceUrl
              altText
            }
          }
        }
      }
    }
  }
`;

export const GET_CART = gql`
  ${CART_FIELDS}
  query GetCart {
    cart {
      ...CartFields
    }
  }
`;

export const ADD_TO_CART = gql`
  ${CART_FIELDS}
  mutation AddToCart($productId: Int!, $quantity: Int!) {
    addToCart(input: { productId: $productId, quantity: $quantity }) {
      cart {
        ...CartFields
      }
      cartItem {
        key
        quantity
      }
    }
  }
`;

export const UPDATE_CART_ITEM = gql`
  ${CART_FIELDS}
  mutation UpdateCartItem($key: ID!, $quantity: Int!) {
    updateItemQuantities(input: { items: [{ key: $key, quantity: $quantity }] }) {
      cart {
        ...CartFields
      }
    }
  }
`;

export const REMOVE_CART_ITEM = gql`
  ${CART_FIELDS}
  mutation RemoveCartItem($keys: [ID]!) {
    removeItemsFromCart(input: { keys: $keys }) {
      cart {
        ...CartFields
      }
    }
  }
`;
