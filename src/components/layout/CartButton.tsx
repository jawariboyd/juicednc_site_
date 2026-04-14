/**
 * CartButton — shopping bag in the site header.
 *
 * Client component: reads CartContext for item count, opens CartDrawer on click.
 */
"use client";

import { useCart } from "@/context/CartContext";

export default function CartButton() {
  const { state, openCart } = useCart();
  const itemCount = state.cart?.contents.itemCount ?? 0;

  return (
    <button
      onClick={openCart}
      aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} item${itemCount !== 1 ? "s" : ""}` : ""}`}
      className="group relative inline-flex items-center gap-2 px-3 py-2 text-brand-bark hover:text-brand-green transition-colors"
    >
      <span className="relative">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5" aria-hidden="true">
          <path d="M4 8h16l-1.3 11a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8L4 8Z" strokeLinejoin="round" />
          <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" strokeLinecap="round" />
        </svg>
        {itemCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-2 min-w-[1.1rem] h-[1.1rem] px-1 inline-flex items-center justify-center rounded-full bg-brand-green text-white text-[0.65rem] font-semibold leading-none"
          >
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </span>
      <span className="hidden sm:inline text-sm font-medium tracking-wide">Basket</span>
    </button>
  );
}
