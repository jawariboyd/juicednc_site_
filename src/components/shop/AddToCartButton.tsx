/**
 * AddToCartButton — triggers the ADD_TO_CART WooGraphQL mutation.
 * Client component: manages loading state, calls cart mutation, dispatches
 * the updated cart to CartContext, and opens the CartDrawer on success.
 *
 * Must be placed inside <CartProvider> in the component tree.
 */
"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { ADD_TO_CART } from "@/lib/queries/cart";
import { cartHeaders } from "@/lib/cart-session";
import { useCart } from "@/context/CartContext";
import type { AddToCartResult } from "@/types/cart";

interface AddToCartButtonProps {
  productId: number;
  productName: string;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK" | "ON_BACKORDER";
  disabled?: boolean;
  /** Quantity to add. Defaults to 1 for list-view cards; detail page passes stepper value. */
  quantity?: number;
}

export default function AddToCartButton({
  productId,
  productName,
  stockStatus,
  disabled = false,
  quantity = 1,
}: AddToCartButtonProps) {
  const { dispatchCart, openCart } = useCart();
  const [error, setError] = useState<string | null>(null);

  const [addToCart, { loading }] = useMutation<AddToCartResult>(ADD_TO_CART);

  const isUnavailable = stockStatus === "OUT_OF_STOCK";
  const isDisabled = disabled || isUnavailable || loading;

  function handleAddToCart() {
    setError(null);
    addToCart({
      variables: { productId, quantity: Math.max(1, quantity) },
      // Evaluate headers at call time so the session token is always fresh.
      // In Apollo Client v4, onCompleted/onError must be passed to the mutate
      // function (not the hook) to fire reliably.
      context: { headers: cartHeaders() },
      onCompleted: (data: AddToCartResult) => {
        dispatchCart({ type: "SET_CART", cart: data.addToCart.cart });
        openCart();
        setError(null);
      },
      onError: (err: Error) => {
        setError(err.message || "Could not add to cart. Please try again.");
      },
    });
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleAddToCart}
        disabled={isDisabled}
        aria-label={`Add ${productName} to cart`}
        className={`
          w-full py-3.5 px-6 rounded-full text-sm uppercase tracking-[0.18em] font-semibold transition-colors
          ${isUnavailable
            ? "bg-brand-bark/15 text-brand-bark/60 cursor-not-allowed"
            : loading
            ? "bg-brand-green/70 text-white cursor-wait"
            : "bg-brand-green text-white hover:bg-brand-green-light"
          }
        `}
      >
        {loading
          ? "Adding…"
          : isUnavailable
          ? "Out of Stock"
          : stockStatus === "ON_BACKORDER"
          ? "Add — Backorder"
          : "Add to Cart"}
      </button>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
