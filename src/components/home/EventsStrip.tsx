/**
 * EventsStrip — homepage community/events section.
 *
 * Async server component: fetches live events from the WP Event CPT via WPGraphQL,
 * resolves each to a concrete next-upcoming date (handles both one-offs and weekly
 * recurring events), and renders the first 5 in an asymmetric grid.
 *
 * Desktop: 3-up grid with a featured large card on the left.
 * Mobile: horizontal snap-scroll rail.
 */
import Link from "next/link";
import { getClient } from "@/lib/apollo/client";
import { GET_EVENTS } from "@/lib/queries/events";
import type { Event, EventsQueryResult } from "@/types/event";
import { normalizeDaysOfWeek, resolveUpcomingDate, sortByUpcoming } from "@/lib/utils/event-dates";
import { formatTime } from "@/lib/utils/format";
import { stripHtml } from "@/lib/utils/seo";

function HomeEventCard({
  event,
  featured = false,
}: {
  event: Event;
  featured?: boolean;
}) {
  const fields = event.eventFields;
  const when = resolveUpcomingDate(event);
  // Callers already filtered via sortByUpcoming, so `when` is always non-null
  // here — but guard for type-safety.
  if (!when) return null;

  const days = normalizeDaysOfWeek(fields?.dayOfWeek);
  const isRecurring = !fields?.eventDate && days.length > 0;
  const month = when.toLocaleString("en-US", { month: "short" }).toUpperCase();
  const day = when.getDate().toString().padStart(2, "0");
  const weekday = when.toLocaleString("en-US", { weekday: "long" });
  const time = formatTime(fields?.startTime);
  const location = fields?.location ?? "The Shop";
  const tag = event.eventCategories.nodes[0]?.name.toLowerCase();
  const summary = stripHtml(event.excerpt);

  return (
    <Link
      href={`/events/${event.slug}`}
      className={`group relative flex flex-col h-full bg-brand-cream border rule hover:border-brand-green transition-colors ${
        featured ? "md:row-span-2 p-8 md:p-10" : "p-6 md:p-7"
      }`}
    >
      {/* Date block */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-baseline gap-3 font-display">
          <span className="text-brand-green text-sm tracking-[0.2em]">{month}</span>
          <span
            className={`text-brand-bark leading-none ${
              featured ? "text-7xl md:text-8xl" : "text-5xl"
            }`}
          >
            {day}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1">
          {tag && (
            <span className="eyebrow px-2 py-1 border rule text-brand-green border-brand-green/40">
              {tag}
            </span>
          )}
          {isRecurring && (
            <span className="eyebrow px-2 py-1 text-brand-bark/60 border rule border-brand-bark/20">
              Weekly
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <h3
        className={`font-display text-brand-bark leading-tight group-hover:text-brand-green transition-colors ${
          featured ? "text-3xl md:text-4xl" : "text-xl md:text-2xl"
        }`}
      >
        {event.title}
      </h3>

      {/* Summary (featured only has room) */}
      {featured && summary && (
        <p className="mt-4 text-brand-bark/75 leading-relaxed max-w-md">
          {summary}
        </p>
      )}

      {/* Meta */}
      <div className="mt-auto pt-6 flex items-end justify-between gap-4">
        <div className="text-xs text-brand-bark/70 leading-relaxed">
          <p className="uppercase tracking-[0.18em]">
            {isRecurring ? `Every ${weekday}` : weekday}
            {time && <> · {time}</>}
          </p>
          <p className="mt-1">{location}</p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full border rule text-brand-bark group-hover:bg-brand-green group-hover:text-white group-hover:border-brand-green transition-colors"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            className="w-4 h-4"
          >
            <path d="M2 8h11M9 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default async function EventsStrip() {
  let all: Event[] = [];
  try {
    const result = await getClient().query<EventsQueryResult>({
      query: GET_EVENTS,
      variables: { first: 100 },
    });
    all = result.data?.events.nodes ?? [];
  } catch {
    // Gracefully handle missing data — renders "No events" state.
  }
  const upcoming = sortByUpcoming(all).slice(0, 3);

  return (
    <section className="relative bg-brand-sage/50 border-b rule">
      <div className="container mx-auto px-6 py-16 md:py-24">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3 flex items-center gap-3">
              <span className="inline-block w-6 h-px bg-brand-bark/60" />
              This season at the shop
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-brand-bark leading-[1.05]">
              Pull up a chair,{" "}
              <span className="italic text-brand-green">stay a while.</span>
            </h2>
          </div>
          <Link
            href="/events"
            className="self-start md:self-end text-sm font-medium uppercase tracking-[0.14em] text-brand-bark border-b-2 border-brand-bark/40 hover:border-brand-green hover:text-brand-green pb-1 transition-colors"
          >
            Full calendar &rarr;
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="border rule bg-brand-cream/60 py-12 text-center">
            <p className="text-brand-bark/70">
              No events scheduled — check back soon.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile: horizontal snap rail — snap-center with matching
                inline padding so the first and last cards can sit centered
                in the viewport, not pinned to the edge. */}
            <div className="md:hidden -mx-6 px-[9vw] flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
              {upcoming.map((ev) => (
                <div key={ev.id} className="snap-center shrink-0 w-[82vw]">
                  <HomeEventCard event={ev} />
                </div>
              ))}
            </div>

            {/* Desktop: clean 3-up grid, equal-size cards */}
            <div className="hidden md:grid md:grid-cols-3 gap-5 md:gap-6 items-stretch">
              {upcoming.map((ev) => (
                <HomeEventCard key={ev.id} event={ev} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
