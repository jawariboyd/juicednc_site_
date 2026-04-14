export interface CartItemImage {
  sourceUrl: string;
  altText: string;
}

export interface CartProduct {
  name: string;
  slug: string;
  image: CartItemImage | null;
}

export interface CartLineItem {
  key: string;
  quantity: number;
  total: string;
  product: {
    node: CartProduct;
  };
}

export interface Cart {
  subtotal: string;
  total: string;
  shippingTotal: string;
  contents: {
    nodes: CartLineItem[];
    itemCount: number;
  };
}

export interface CartQueryResult {
  cart: Cart | null;
}

export interface AddToCartInput {
  productId: number;
  quantity: number;
}

export interface AddToCartResult {
  addToCart: {
    cart: Cart;
    cartItem: CartLineItem;
  };
}

export interface UpdateCartItemQuantitiesResult {
  updateItemQuantities: {
    cart: Cart;
  };
}

export interface RemoveItemsFromCartResult {
  removeItemsFromCart: {
    cart: Cart;
  };
}
