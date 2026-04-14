/**
 * CartDrawer — slide-over panel displaying the current cart contents.
 * Client component: reads CartContext for open/close state and cart data.
 * Renders CartItem for each line item and CartSummary for totals/checkout.
 * Includes a backdrop that closes the drawer on click, and traps focus when open.
 */
"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import CartEmpty from "./CartEmpty";

export default function CartDrawer() {
  const { state, closeCart } = useCart();
  const { isOpen, cart, isLoading } = state;
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus the close button when the drawer opens for keyboard accessibility
  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) closeCart();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  const itemCount = cart?.contents.itemCount ?? 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-brand-paper shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b rule">
          <h2 className="font-display text-2xl text-brand-bark leading-none">
            Cart{itemCount > 0 ? <span className="text-brand-bark/50 text-base ml-2">({itemCount})</span> : null}
          </h2>
          <button
            ref={closeButtonRef}
            onClick={closeCart}
            aria-label="Close cart"
            className="p-2 text-brand-bark/60 hover:text-brand-bark transition-colors rounded"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body — scrollable item list */}
        <div className="flex-1 overflow-y-auto px-5">
          {isLoading ? (
            /* Loading skeleton */
            <div className="py-4 space-y-4 animate-pulse">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-16 h-16 bg-brand-bark/10 rounded-sm shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 bg-brand-bark/10 rounded w-3/4" />
                    <div className="h-4 bg-brand-bark/10 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : cart && cart.contents.nodes.length > 0 ? (
            <ul className="divide-y divide-brand-bark/10">
              {cart.contents.nodes.map((item) => (
                <CartItem key={item.key} item={item} />
              ))}
            </ul>
          ) : (
            <CartEmpty />
          )}
        </div>

        {/* Footer — totals + checkout CTA */}
        {cart && cart.contents.nodes.length > 0 && (
          <div className="px-5 pb-6 pt-3">
            <CartSummary
              subtotal={cart.subtotal}
              total={cart.total}
              shippingTotal={cart.shippingTotal}
              itemCount={itemCount}
              variant="drawer"
            />
          </div>
        )}
      </div>
    </>
  );
}
