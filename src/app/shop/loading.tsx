/**
 * Loading skeleton for the shop page — displayed via Suspense while products load.
 * Mimics the CategoryFilter pill row and ProductGrid layout to avoid layout shift.
 */
export default function ShopLoading() {
  return (
    <div className="container mx-auto px-4 py-10 animate-pulse">
      {/* Page title */}
      <div className="h-9 bg-gray-200 rounded w-24 mb-8" />

      {/* Category filter skeleton */}
      <div className="flex gap-2 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-8 bg-gray-200 rounded-full w-20" />
        ))}
      </div>

      {/* Product grid skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-gray-100 overflow-hidden">
            <div className="aspect-square bg-gray-200" />
            <div className="p-4 space-y-2">
              <div className="h-3 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
