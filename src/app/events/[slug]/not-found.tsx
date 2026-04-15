/**
 * 404 page for /events/[slug] — rendered when notFound() is called
 * because the event slug does not match any published event CPT entry.
 */
import Link from "next/link";

export default function EventNotFound() {
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-brand-bark mb-3">
        Event not found
      </h1>
      <p className="text-gray-500 mb-8">
        This event may have ended or the URL is incorrect.
      </p>
      <Link
        href="/events"
        className="inline-block px-5 py-2.5 bg-brand-green text-white text-sm font-medium rounded hover:bg-brand-green-light transition-colors"
      >
        Back to Events
      </Link>
    </div>
  );
}
