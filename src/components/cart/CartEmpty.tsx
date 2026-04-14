/**
 * CartEmpty — empty state display for the cart.
 * Server-safe (no hooks) — can be rendered inside server or client components.
 * Shows an illustration-style message and a link back to the shop.
 */
import Link from "next/link";

export default function CartEmpty() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {/* Empty bag icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1}
        stroke="currentColor"
        className="w-16 h-16 text-brand-bark/30 mb-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
        />
      </svg>

      <p className="eyebrow mb-2">Nothing here yet</p>
      <h2 className="font-display text-2xl text-brand-bark mb-2">
        Your cart is empty
      </h2>
      <p className="text-sm text-brand-ink/60 mb-6 max-w-xs">
        Add some herbs, teas, or supplements to get started.
      </p>
      <Link
        href="/shop"
        className="inline-block px-6 py-2.5 bg-brand-green text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-full hover:bg-brand-green-light transition-colors"
      >
        Browse the Shop
      </Link>
    </div>
  );
}
