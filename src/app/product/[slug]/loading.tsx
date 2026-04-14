/**
 * Loading skeleton for the product detail page.
 * Mimics the two-column layout (image left, info right) to minimize layout shift.
 */
export default function ProductLoading() {
  return (
    <div className="container mx-auto px-4 py-10 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image skeleton */}
        <div className="aspect-square bg-gray-200 rounded-lg" />

        {/* Info skeleton */}
        <div className="space-y-4 pt-2">
          <div className="h-3 bg-gray-200 rounded w-24" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-8 bg-gray-200 rounded w-2/4" />
          <div className="space-y-2 mt-4">
            <div className="h-4 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-4/6" />
          </div>
          <div className="h-12 bg-gray-200 rounded mt-6" />
        </div>
      </div>
    </div>
  );
}
