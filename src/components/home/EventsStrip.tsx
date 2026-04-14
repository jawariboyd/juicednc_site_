/**
 * EventsStrip — homepage community/events section.
 *
 * Desktop: 3-up card row with a featured large card on the left.
 * Mobile: horizontal snap-scroll rail so glance-and-scroll feels natural.
 * Data is currently hardcoded in `events.data.ts`.
 */
import Link from "next/link";
import { UPCOMING_EVENTS } from "./events.data";
import type { StoreEvent } from "@/types/event";

function formatDateParts(iso: string) {
  const d = new Date(iso);
  return {
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    day: d.getDate().toString().padStart(2, "0"),
    weekday: d.toLocaleString("en-US", { weekday: "long" }),
    time: d.toLocaleString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

function EventCard({ event, featured = false }: { event: StoreEvent; featured?: boolean }) {
  const { month, day, weekday, time } = formatDateParts(event.date);
  return (
    <Link
      href={event.href ?? "/events"}
      className={`group relative flex flex-col bg-brand-cream border rule hover:border-brand-green transition-colors ${
        featured ? "md:row-span-2 p-8 md:p-10" : "p-6 md:p-7"
      }`}
    >
      {/* Date block */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-baseline gap-3 font-display">
          <span className="text-brand-green text-sm tracking-[0.2em]">{month}</span>
          <span className={`text-brand-bark leading-none ${featured ? "text-7xl md:text-8xl" : "text-5xl"}`}>
            {day}
          </span>
        </div>
        {event.tag && (
          <span className="eyebrow px-2 py-1 border rule text-brand-green border-brand-green/40">
            {event.tag}
          </span>
        )}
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
      {featured && (
        <p className="mt-4 text-brand-bark/75 leading-relaxed max-w-md">
          {event.summary}
        </p>
      )}

      {/* Meta */}
      <div className={`mt-auto pt-6 flex items-end justify-between gap-4 ${featured ? "" : ""}`}>
        <div className="text-xs text-brand-bark/70 leading-relaxed">
          <p className="uppercase tracking-[0.18em]">{weekday} · {time}</p>
          <p className="mt-1">{event.location}</p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full border rule text-brand-bark group-hover:bg-brand-green group-hover:text-white group-hover:border-brand-green transition-colors"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-4 h-4">
            <path d="M2 8h11M9 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default function EventsStrip() {
  const [featured, ...rest] = UPCOMING_EVENTS;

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
              Come in, sit down, <span className="italic text-brand-green">learn a thing.</span>
            </h2>
          </div>
          <Link
            href="/events"
            className="self-start md:self-end text-sm font-medium uppercase tracking-[0.14em] text-brand-bark border-b-2 border-brand-bark/40 hover:border-brand-green hover:text-brand-green pb-1 transition-colors"
          >
            Full calendar &rarr;
          </Link>
        </div>

        {/* Mobile: horizontal snap rail */}
        <div className="md:hidden -mx-6 px-6 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
          {UPCOMING_EVENTS.slice(0, 5).map((ev) => (
            <div key={ev.id} className="snap-start shrink-0 w-[82%]">
              <EventCard event={ev} />
            </div>
          ))}
        </div>

        {/* Desktop: asymmetric grid — one featured tall + 4 small */}
        <div className="hidden md:grid grid-cols-3 grid-rows-2 gap-5">
          <EventCard event={featured} featured />
          {rest.slice(0, 4).map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      </div>
    </section>
  );
}
