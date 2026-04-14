/**
 * Cart page — displays the full cart contents as a standalone page.
 * Client component: the cart data lives in CartContext (client-side),
 * so this page must be a client component to read from it.
 * The CartDrawer is the primary cart UX (accessible from every page);
 * this page acts as a fallback and for deeper linking.
 */
"use client";

import { useCart } from "@/context/CartContext";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import CartEmpty from "@/components/cart/CartEmpty";
import Link from "next/link";

export default function CartPage() {
  const { state } = useCart();
  const { cart, isLoading } = state;

  return (
    <div className="container mx-auto px-4 py-16 md:py-20 max-w-2xl">
      <header className="mb-10">
        <p className="eyebrow mb-3">Checkout</p>
        <div className="flex items-end justify-between gap-4">
          <h1 className="font-display text-5xl text-brand-bark leading-none">Your Cart</h1>
          <Link
            href="/shop"
            className="text-sm text-brand-green hover:text-brand-green-light transition-colors shrink-0 pb-1"
          >
            Continue shopping →
          </Link>
        </div>
        <div className="border-t rule mt-8" />
      </header>

      {isLoading ? (
        /* Loading skeleton */
        <div className="animate-pulse space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-4 py-4 border-b rule">
              <div className="w-20 h-20 bg-brand-bark/10 rounded-sm shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 bg-brand-bark/10 rounded w-3/4" />
                <div className="h-4 bg-brand-bark/10 rounded w-1/3" />
                <div className="h-8 bg-brand-bark/10 rounded w-24 mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : cart && cart.contents.nodes.length > 0 ? (
        <div className="space-y-8">
          {/* Item list */}
          <ul className="divide-y divide-brand-bark/10">
            {cart.contents.nodes.map((item) => (
              <CartItem key={item.key} item={item} />
            ))}
          </ul>

          {/* Totals + checkout CTA */}
          <CartSummary
            subtotal={cart.subtotal}
            total={cart.total}
            shippingTotal={cart.shippingTotal}
            itemCount={cart.contents.itemCount}
          />
        </div>
      ) : (
        <CartEmpty />
      )}
    </div>
  );
}
