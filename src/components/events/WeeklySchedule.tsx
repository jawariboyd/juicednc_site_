/**
 * WeeklySchedule — renders two sections:
 *   1. "This Week" — recurring events grouped by day-of-week (Mon → Sun)
 *   2. "Upcoming Special Events" — one-off events (have eventDate) sorted chronologically.
 *      Past one-offs are filtered out based on today's local date.
 *
 * An event is considered one-off when eventFields.eventDate is a valid ISO date.
 * Otherwise it's treated as weekly recurring and placed in a dayOfWeek bucket.
 * Server component: pure layout, delegates card rendering to EventCard.
 */
import type { Event } from "@/types/event";
import EventCard from "./EventCard";
import { formatTime, formatDate } from "@/lib/utils/format";
import { normalizeDaysOfWeek } from "@/lib/utils/event-dates";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

interface WeeklyScheduleProps {
  events: Event[];
}

function sortByStartTime(a: Event, b: Event): number {
  const at = a.eventFields?.startTime ?? "";
  const bt = b.eventFields?.startTime ?? "";
  return at.localeCompare(bt);
}

function sortByDateThenTime(a: Event, b: Event): number {
  const ad = a.eventFields?.eventDate ?? "";
  const bd = b.eventFields?.eventDate ?? "";
  if (ad !== bd) return ad.localeCompare(bd);
  return sortByStartTime(a, b);
}

/** Today's date as YYYY-MM-DD in the server's local timezone. */
function todayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function WeeklySchedule({ events }: WeeklyScheduleProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        No events found.
      </div>
    );
  }

  const today = todayIso();
  const recurring: Event[] = [];
  const oneOffs: Event[] = [];

  for (const event of events) {
    const date = event.eventFields?.eventDate;
    if (date) {
      // Multi-day runs stay in the "upcoming special events" list through
      // their final day, not just their start date.
      const runEnd = event.eventFields?.endDate ?? date;
      if (runEnd >= today) oneOffs.push(event);
    } else {
      recurring.push(event);
    }
  }

  // ── Recurring: bucket by day-of-week ──────────────────────────────
  const buckets = new Map<string, Event[]>();
  for (const day of DAYS) buckets.set(day, []);
  const otherRecurring: Event[] = [];

  for (const event of recurring) {
    const days = normalizeDaysOfWeek(event.eventFields?.dayOfWeek);
    const placed = days.filter((day) => buckets.has(day));
    if (placed.length === 0) {
      otherRecurring.push(event);
      continue;
    }
    // A multi-day event (e.g. MWF) appears in each matching day bucket so the
    // "This Week" view surfaces it under every day it runs.
    for (const day of placed) buckets.get(day)!.push(event);
  }

  const daySections: Array<{ day: string; events: Event[] }> = [];
  for (const day of DAYS) {
    const dayEvents = buckets.get(day)!.slice().sort(sortByStartTime);
    if (dayEvents.length > 0) daySections.push({ day, events: dayEvents });
  }
  if (otherRecurring.length > 0) {
    daySections.push({ day: "Other", events: otherRecurring.slice().sort(sortByStartTime) });
  }

  oneOffs.sort(sortByDateThenTime);

  let cardIndex = 0;
  const nextPriority = () => {
    const p = cardIndex < 4;
    cardIndex += 1;
    return p;
  };

  return (
    <div className="space-y-14">
      {/* Weekly recurring */}
      {daySections.length > 0 && (
        <div className="space-y-10">
          <h2 className="text-2xl font-bold text-brand-bark">This Week</h2>
          {daySections.map(({ day, events: dayEvents }) => (
            <section key={day}>
              <h3 className="text-xl font-semibold text-brand-bark border-b border-gray-200 pb-2 mb-4">
                {day}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {dayEvents.map((event) => (
                  <EventCard key={event.id} event={event} priority={nextPriority()} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* One-off special events */}
      {oneOffs.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-brand-bark">Upcoming Special Events</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {oneOffs.map((event) => (
              <EventCard key={event.id} event={event} priority={nextPriority()} />
            ))}
          </div>
          {/* Explicit date labels below each card not needed — EventCard shows the date */}
          <p className="sr-only">
            Next special event: {formatDate(oneOffs[0].eventFields!.eventDate!)} at{" "}
            {formatTime(oneOffs[0].eventFields?.startTime) || "TBD"}
          </p>
        </div>
      )}
    </div>
  );
}
