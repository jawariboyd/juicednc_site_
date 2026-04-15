/**
 * EventCard — compact event tile used inside WeeklySchedule.
 * Server component: renders title, time range, cost, location, and optional signup CTA.
 * Links to the event detail page at /events/[slug].
 */
import Link from "next/link";
import Image from "next/image";
import type { Event } from "@/types/event";
import { formatTime, formatDateOnly } from "@/lib/utils/format";

interface EventCardProps {
  event: Event;
  /** Set to true for the first ~4 cards to prioritize LCP image loading. */
  priority?: boolean;
}

/** Fallback graphic shown when an event has no featured image. */
function CalendarPlaceholder() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-16 h-16 text-brand-green/50"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
      <path d="M8 3v4M16 3v4" />
      <circle cx="8" cy="14" r="0.5" fill="currentColor" />
      <circle cx="12" cy="14" r="0.5" fill="currentColor" />
      <circle cx="16" cy="14" r="0.5" fill="currentColor" />
    </svg>
  );
}

export default function EventCard({ event, priority = false }: EventCardProps) {
  const fields = event.eventFields;
  const start = formatTime(fields?.startTime);
  const end = formatTime(fields?.endTime);
  const timeRange = start && end ? `${start} – ${end}` : start;
  // One-off events display their date; recurring events show only the time range
  // (the WeeklySchedule parent renders a day-of-week heading for those).
  const dateLabel = fields?.eventDate ? formatDateOnly(fields.eventDate) : null;

  return (
    <article className="group flex flex-col rounded-lg overflow-hidden border border-gray-200 hover:border-brand-green transition-colors bg-white">
      <Link href={`/events/${event.slug}`} tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-[4/3] bg-brand-cream overflow-hidden flex items-center justify-center">
          {event.featuredImage ? (
            <Image
              src={event.featuredImage.node.sourceUrl}
              alt={event.featuredImage.node.altText || event.title}
              fill
              className="object-contain group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
            />
          ) : (
            <CalendarPlaceholder />
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-4 gap-2">
        {event.eventCategories.nodes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {event.eventCategories.nodes.slice(0, 2).map((cat) => (
              <span
                key={cat.slug}
                className="text-xs text-gray-500 uppercase tracking-wide"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        <Link
          href={`/events/${event.slug}`}
          className="text-base font-semibold text-brand-bark hover:text-brand-green transition-colors line-clamp-2"
        >
          {event.title}
        </Link>

        {(dateLabel || timeRange) && (
          <p className="text-sm text-brand-green font-medium">
            {dateLabel}
            {dateLabel && timeRange && <span className="text-gray-400"> · </span>}
            {timeRange}
          </p>
        )}

        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          {fields?.location && (
            <div>
              <dt className="sr-only">Location</dt>
              <dd>{fields.location}</dd>
            </div>
          )}
          {fields?.cost && (
            <div>
              <dt className="sr-only">Cost</dt>
              <dd>{fields.cost}</dd>
            </div>
          )}
        </dl>

        {fields?.signUpUrl && (
          <a
            href={fields.signUpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto pt-2 text-xs font-semibold text-brand-green hover:text-brand-green-light tracking-wide uppercase"
          >
            Sign up →
          </a>
        )}
      </div>
    </article>
  );
}
