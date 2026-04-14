/**
 * Error boundary for the shop page.
 * Client component (required by Next.js error boundary convention).
 * The reset() function re-attempts rendering the shop segment.
 */
"use client";

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="text-xl font-semibold text-brand-bark mb-3">
        Could not load products
      </h2>
      <p className="text-gray-500 mb-6 text-sm">
        {error.message || "An unexpected error occurred."}
      </p>
      <button
        onClick={reset}
        className="px-5 py-2.5 bg-brand-green text-white text-sm font-medium rounded hover:bg-brand-green-light transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
