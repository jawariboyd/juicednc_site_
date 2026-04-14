/**
 * 404 page for /herbs/[slug] — rendered when notFound() is called
 * because the herb slug does not match any published herb CPT entry.
 */
import Link from "next/link";

export default function HerbNotFound() {
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-brand-bark mb-3">
        Herb not found
      </h1>
      <p className="text-gray-500 mb-8">
        This herb may have been removed or the URL is incorrect.
      </p>
      <Link
        href="/herbs"
        className="inline-block px-5 py-2.5 bg-brand-green text-white text-sm font-medium rounded hover:bg-brand-green-light transition-colors"
      >
        Back to Herb Library
      </Link>
    </div>
  );
}
