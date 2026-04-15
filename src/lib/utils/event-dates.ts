/**
 * Date resolution helpers for Event CPT records.
 *
 * Every event has a "next upcoming occurrence" in concrete local time — either
 * the one-off `eventDate` itself, or the next calendar date that matches the
 * recurring `dayOfWeek`. Callers sort by this resolved `Date` so one-offs and
 * recurring events can live on the same timeline (homepage, upcoming lists).
 */
import type { Event } from "@/types/event";

const DAY_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/** Parses "HH:MM" or "HH:MM:SS" into [hour, minute]. Returns [0, 0] on failure. */
function parseTime(raw: string | null | undefined): [number, number] {
  if (!raw) return [0, 0];
  const match = /^(\d{1,2}):(\d{2})/.exec(raw.trim());
  if (!match) return [0, 0];
  return [parseInt(match[1], 10), parseInt(match[2], 10)];
}

/** Parses "YYYY-MM-DD" into a local-midnight Date (avoids UTC off-by-one). */
function parseLocalDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/**
 * Resolves an event to the next upcoming Date in local time.
 * Returns null if the event has no date info, or if a one-off's date is past.
 */
export function resolveUpcomingDate(event: Event, now: Date = new Date()): Date | null {
  const fields = event.eventFields;
  if (!fields) return null;

  const [hour, minute] = parseTime(fields.startTime);

  // One-off: use the explicit eventDate.
  if (fields.eventDate) {
    const base = parseLocalDate(fields.eventDate);
    if (!base) return null;
    base.setHours(hour, minute, 0, 0);
    return base < now ? null : base;
  }

  // Recurring: find the next calendar date matching dayOfWeek.
  if (fields.dayOfWeek && fields.dayOfWeek in DAY_INDEX) {
    const targetDow = DAY_INDEX[fields.dayOfWeek];
    const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    const todayDow = candidate.getDay();
    let offset = (targetDow - todayDow + 7) % 7;
    // If target is today but start time already passed, jump a week.
    if (offset === 0 && candidate < now) offset = 7;
    candidate.setDate(candidate.getDate() + offset);
    return candidate;
  }

  return null;
}

/**
 * Sorts events ascending by their next upcoming occurrence, dropping any
 * events that have no resolvable upcoming date.
 */
export function sortByUpcoming(events: Event[], now: Date = new Date()): Event[] {
  return events
    .map((event) => ({ event, when: resolveUpcomingDate(event, now) }))
    .filter((row): row is { event: Event; when: Date } => row.when !== null)
    .sort((a, b) => a.when.getTime() - b.when.getTime())
    .map((row) => row.event);
}
