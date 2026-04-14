/**
 * CartSummary — displays cart totals and the checkout CTA at the bottom of the CartDrawer.
 * Client component: reads checkout URL from env and handles the checkout redirect.
 */
"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils/format";

interface CartSummaryProps {
  /** Raw price string from WooGraphQL (may contain HTML). */
  subtotal: string;
  /** Raw price string from WooGraphQL (may contain HTML). */
  total: string;
  /** Raw price string from WooGraphQL (may contain HTML). */
  shippingTotal: string;
  /** Total number of items in the cart. */
  itemCount: number;
  /** "drawer" → CTA goes to /cart; "page" → CTA goes to external checkout. */
  variant?: "drawer" | "page";
}

export default function CartSummary({
  subtotal,
  total,
  shippingTotal,
  itemCount,
  variant = "page",
}: CartSummaryProps) {
  const isDrawer = variant === "drawer";
  const ctaHref = isDrawer
    ? "/cart"
    : process.env.NEXT_PUBLIC_WC_CHECKOUT_URL ?? "/cart";
  const ctaLabel = isDrawer ? "Proceed to Cart" : "Proceed to Checkout";

  return (
    <div className="bg-brand-cream border border-brand-bark/15 rounded-sm p-5 space-y-4">
      {/* Line items */}
      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between text-brand-ink/70">
          <span>Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-brand-ink/70">
          <span>Shipping</span>
          <span>
            {formatPrice(shippingTotal) || (
              <span className="text-brand-bark/60 italic">calculated at checkout</span>
            )}
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-between items-baseline text-brand-bark border-t rule pt-3">
        <span className="eyebrow">Total</span>
        <span className="font-display text-2xl">{formatPrice(total)}</span>
      </div>

      {/* Checkout CTA — Link for client-side nav to /cart, full reload for external WC checkout */}
      <Link
        href={ctaHref}
        className="block w-full text-center py-3.5 bg-brand-green text-white text-sm uppercase tracking-[0.18em] font-semibold rounded-full hover:bg-brand-green-light transition-colors"
      >
        {ctaLabel}
      </Link>

      <p className="text-xs text-center text-brand-bark/60">
        Taxes and shipping calculated at checkout
      </p>
    </div>
  );
}
