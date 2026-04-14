/**
 * Loading skeleton for the herb library index page.
 * Mimics the search bar, category pills, and herb grid layout to minimize layout shift.
 */
export default function HerbsLoading() {
  return (
    <div className="container mx-auto px-4 py-10 animate-pulse">
      {/* Page title */}
      <div className="h-9 bg-gray-200 rounded w-40 mb-8" />

      {/* Filter bar skeleton */}
      <div className="space-y-4 mb-8">
        <div className="h-10 bg-gray-200 rounded w-full max-w-md" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 bg-gray-200 rounded-full w-20" />
          ))}
        </div>
      </div>

      {/* Herb grid skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-gray-100 overflow-hidden">
            <div className="aspect-square bg-gray-200" />
            <div className="p-4 space-y-2">
              <div className="h-3 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2 italic" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
