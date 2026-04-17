/**
 * EventDetail — full event detail layout for the /events/[slug] page.
 * Server component: composes the featured image, event fields (ACF data),
 * and the WP editor content into a two-column layout.
 */
import Image from "next/image";
import type { Event } from "@/types/event";
import EventFields from "./EventFields";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

interface EventDetailProps {
  event: Event;
}

export default function EventDetail({ event }: EventDetailProps) {
  const primaryCategory = event.eventCategories.nodes[0];
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Events", href: "/events" },
    ...(primaryCategory
      ? [
          {
            label: primaryCategory.name,
            href: `/events?category=${encodeURIComponent(primaryCategory.slug)}`,
          },
        ]
      : []),
    { label: event.title },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-6">
        <Breadcrumbs items={crumbs} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        {/* Featured image — object-contain so tall flyers display in full without cropping. */}
        <div className="relative w-full bg-brand-cream rounded-lg overflow-hidden flex items-center justify-center">
          {event.featuredImage ? (
            <Image
              src={event.featuredImage.node.sourceUrl}
              alt={event.featuredImage.node.altText || event.title}
              width={800}
              height={1200}
              className="w-full h-auto object-contain"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="aspect-[4/3] w-full flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-24 h-24 text-brand-green/50"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 9h18" />
                <path d="M8 3v4M16 3v4" />
                <circle cx="8" cy="14" r="0.5" fill="currentColor" />
                <circle cx="12" cy="14" r="0.5" fill="currentColor" />
                <circle cx="16" cy="14" r="0.5" fill="currentColor" />
              </svg>
            </div>
          )}
        </div>

        {/* Event info */}
        <div className="space-y-6">
          {event.eventCategories.nodes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {event.eventCategories.nodes.map((cat) => (
                <span
                  key={cat.slug}
                  className="text-xs font-semibold text-brand-green uppercase tracking-wider"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl font-bold text-brand-bark">{event.title}</h1>

          {event.eventFields && <EventFields fields={event.eventFields} />}

          {event.content && (
            <div className="border-t border-gray-200 pt-6">
              <div
                className="text-brand-bark/90 leading-relaxed prose prose-sm max-w-none prose-p:text-brand-bark/90 prose-headings:text-brand-bark prose-strong:text-brand-bark prose-a:text-brand-green"
                dangerouslySetInnerHTML={{ __html: event.content }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
