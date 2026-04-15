/**
 * QuickAddButton — compact "Add" pill rendered as an overlay on ProductCard.
 *
 * Placement is controlled by the parent (positioned absolutely inside the
 * card's image well). Visibility:
 *   - Mobile (< md): always visible.
 *   - Desktop (≥ md): hidden until the parent .group is hovered/focused.
 *
 * Reuses the same WooGraphQL mutation flow as AddToCartButton.
 * Must live inside <CartProvider>.
 */
"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { ADD_TO_CART } from "@/lib/queries/cart";
import { cartHeaders } from "@/lib/cart-session";
import { useCart } from "@/context/CartContext";
import type { AddToCartResult } from "@/types/cart";

interface QuickAddButtonProps {
  productId: number;
  productName: string;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK" | "ON_BACKORDER";
}

export default function QuickAddButton({
  productId,
  productName,
  stockStatus,
}: QuickAddButtonProps) {
  const { dispatchCart, openCart } = useCart();
  const [addToCart, { loading }] = useMutation<AddToCartResult>(ADD_TO_CART);
  const [justAdded, setJustAdded] = useState(false);

  const isUnavailable = stockStatus === "OUT_OF_STOCK";
  if (isUnavailable) return null;

  function handleClick(e: React.MouseEvent) {
    // Stop the click from bubbling up to the wrapping product link.
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      variables: { productId, quantity: 1 },
      context: { headers: cartHeaders() },
      onCompleted: (data) => {
        dispatchCart({ type: "SET_CART", cart: data.addToCart.cart });
        openCart();
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1200);
      },
    });
  }

  const checkIcon = (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="w-4 h-4 md:w-3.5 md:h-3.5"
      aria-hidden="true"
    >
      <path d="M3 8l3.5 3.5L13 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  /**
   * Cart + plus icon (mobile only). Outline cart with a small "+" badge to
   * communicate "add to cart" without text.
   */
  const cartPlusIcon = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M3 4h2l2.5 11h11l2-8H6" />
      <circle cx="9" cy="20" r="1.2" />
      <circle cx="17" cy="20" r="1.2" />
      <path d="M17 3v4M15 5h4" />
    </svg>
  );

  return (
    <>
      {/* Mobile: compact circular icon button, always visible. */}
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-label={`Add ${productName} to cart`}
        className={`
          md:hidden absolute bottom-3 right-3 z-10
          flex items-center justify-center
          w-10 h-10 rounded-full
          bg-brand-bark text-brand-cream shadow-md
          transition-colors active:bg-brand-green
          ${loading ? "cursor-wait opacity-80" : ""}
        `}
      >
        {loading || justAdded ? checkIcon : cartPlusIcon}
      </button>

      {/* Desktop: full-width pill at the bottom of the card, fades in on hover. */}
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-label={`Quick add ${productName} to cart`}
        className={`
          hidden md:flex
          absolute bottom-3 left-3 right-3 z-10
          items-center justify-center gap-2
          py-2.5 px-4 rounded-full
          text-xs font-semibold uppercase tracking-[0.16em]
          bg-brand-bark text-brand-cream shadow-md
          transition-all duration-200
          hover:bg-brand-green
          opacity-0 translate-y-2
          group-hover:opacity-100 group-hover:translate-y-0
          group-focus-within:opacity-100 group-focus-within:translate-y-0
          focus-visible:opacity-100 focus-visible:translate-y-0
          ${loading ? "cursor-wait" : ""}
        `}
      >
        {loading ? (
          "Adding…"
        ) : justAdded ? (
          <>
            {checkIcon}
            Added
          </>
        ) : (
          <>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <path d="M8 3v10M3 8h10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Quick Add
          </>
        )}
      </button>
    </>
  );
}
