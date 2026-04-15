/**
 * Loading skeleton for the events index page.
 * Mimics search bar, category pills, and two day-sections to minimize layout shift.
 */
export default function EventsLoading() {
  return (
    <div className="container mx-auto px-4 py-10 animate-pulse">
      <div className="h-9 bg-gray-200 rounded w-32 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-8" />

      <div className="space-y-4 mb-8">
        <div className="h-10 bg-gray-200 rounded w-full max-w-md" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 bg-gray-200 rounded-full w-20" />
          ))}
        </div>
      </div>

      <div className="space-y-10">
        {[1, 2].map((section) => (
          <div key={section}>
            <div className="h-6 bg-gray-200 rounded w-32 mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-lg border border-gray-100 overflow-hidden">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
