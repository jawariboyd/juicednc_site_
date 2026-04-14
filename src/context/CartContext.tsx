/**
 * CartContext — global cart state for the Juiced! storefront.
 *
 * Manages two concerns in one context:
 *   1. Cart data (products, totals) synced from WooGraphQL
 *   2. Cart drawer open/close state for the slide-over UI
 *
 * CartProvider should wrap the root layout content (inside ApolloWrapper).
 * All cart mutations (ADD_TO_CART, UPDATE_CART_ITEM, REMOVE_CART_ITEM) dispatch
 * SET_CART after completion to keep this state in sync.
 *
 * Use the useCart() hook to access state and helpers in any client component.
 */
"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useQuery } from "@apollo/client/react";
import { GET_CART } from "@/lib/queries/cart";
import { cartHeaders } from "@/lib/cart-session";
import type { Cart, CartQueryResult } from "@/types/cart";

// ---------------------------------------------------------------------------
// State & actions
// ---------------------------------------------------------------------------

interface CartState {
  /** Cart data from WooGraphQL, null until first fetch or if cart is empty. */
  cart: Cart | null;
  /** Whether the CartDrawer slide-over is open. */
  isOpen: boolean;
  /** True while the initial GET_CART fetch is in flight on mount. */
  isLoading: boolean;
}

type CartAction =
  | { type: "SET_CART"; cart: Cart }
  | { type: "CLEAR_CART" }
  | { type: "OPEN_CART" }
  | { type: "CLOSE_CART" }
  | { type: "SET_LOADING"; loading: boolean };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "SET_CART":
      return { ...state, cart: action.cart, isLoading: false };
    case "CLEAR_CART":
      return { ...state, cart: null };
    case "OPEN_CART":
      return { ...state, isOpen: true };
    case "CLOSE_CART":
      return { ...state, isOpen: false };
    case "SET_LOADING":
      return { ...state, isLoading: action.loading };
    default:
      return state;
  }
}

const initialState: CartState = {
  cart: null,
  isOpen: false,
  isLoading: true,
};

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface CartContextValue {
  state: CartState;
  /** Open the CartDrawer. */
  openCart: () => void;
  /** Close the CartDrawer. */
  closeCart: () => void;
  /** Dispatch a cart action (e.g. SET_CART after a mutation). */
  dispatchCart: React.Dispatch<CartAction>;
}

const CartContext = createContext<CartContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

/** Inner component that runs the GET_CART query — must be inside ApolloNextAppProvider. */
function CartLoader({ dispatch }: { dispatch: React.Dispatch<CartAction> }) {
  // skip starts true (SSR-safe). A client-only effect checks localStorage once
  // on mount and flips it to false only if a prior session token exists. This
  // means GET_CART runs on page-load cart restoration but NOT mid-session after
  // a mutation saves a new token — which would race against the mutation result
  // and overwrite the cart with an empty response.
  const [skip, setSkip] = useState(true);

  useEffect(() => {
    if (localStorage.getItem("woo-session")) {
      setSkip(false);
    }
    // No session: the data useEffect below handles SET_LOADING(false) via the
    // else branch (data stays undefined, which is falsy).
  }, []);

  const { data } = useQuery<CartQueryResult>(GET_CART, {
    context: { headers: cartHeaders() },
    skip,
  });

  useEffect(() => {
    if (data?.cart) {
      dispatch({ type: "SET_CART", cart: data.cart });
    } else {
      dispatch({ type: "SET_LOADING", loading: false });
    }
  }, [data, dispatch]);

  return null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const openCart = useCallback(() => dispatch({ type: "OPEN_CART" }), []);
  const closeCart = useCallback(() => dispatch({ type: "CLOSE_CART" }), []);

  return (
    <CartContext.Provider
      value={{ state, openCart, closeCart, dispatchCart: dispatch }}
    >
      {/* CartLoader sits inside the provider so it can dispatch actions */}
      <CartLoader dispatch={dispatch} />
      {children}
    </CartContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Access cart state and actions from any client component.
 * Must be used inside <CartProvider> — throws otherwise.
 */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return ctx;
}
