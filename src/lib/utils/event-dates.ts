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
 *
 * "Past" here means strictly before *today* — an event stays visible through
 * the rest of its event-day even after its start time has ticked by. This
 * matches how the client thinks about it: "Thursday's event" shouldn't vanish
 * at 8:01pm just because the show started at 8:00pm.
 */
export function resolveUpcomingDate(event: Event, now: Date = new Date()): Date | null {
  const fields = event.eventFields;
  if (!fields) return null;

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [hour, minute] = parseTime(fields.startTime);

  // One-off: use the explicit eventDate.
  if (fields.eventDate) {
    const base = parseLocalDate(fields.eventDate);
    if (!base) return null;
    base.setHours(hour, minute, 0, 0);
    return base < startOfToday ? null : base;
  }

  // Recurring: find the next calendar date matching dayOfWeek.
  if (fields.dayOfWeek && fields.dayOfWeek in DAY_INDEX) {
    const targetDow = DAY_INDEX[fields.dayOfWeek];
    const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    const todayDow = candidate.getDay();
    const offset = (targetDow - todayDow + 7) % 7;
    // If target is today, keep today's occurrence — even if its start time
    // has already passed. It rolls forward on the natural day change.
    candidate.setDate(candidate.getDate() + offset);
    return candidate;
  }

  return null;
}

export interface Occurrence {
  event: Event;
  /** ISO datetime string — safe to pass across the server→client boundary. */
  iso: string;
}

/** YYYY-MM-DD in local time from a Date. */
function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Expands events into concrete occurrences over a time window.
 *
 * One-off events (with eventDate) contribute a single occurrence if that date
 * falls within the window. Recurring events (dayOfWeek, no eventDate) emit one
 * occurrence per week across the window.
 *
 * The window starts at `start` (defaults to today) and extends to `endOrMonths`
 * (a concrete Date or a number of months from `now`). Pass a `start` earlier
 * than `now` to include past occurrences — useful for calendar/week pickers
 * that let the user browse previous weeks.
 */
export function expandOccurrences(
  events: Event[],
  endOrMonths: Date | number = 6,
  now: Date = new Date(),
  start: Date = new Date(now.getFullYear(), now.getMonth(), now.getDate()),
): Occurrence[] {
  const end =
    endOrMonths instanceof Date
      ? endOrMonths
      : new Date(now.getFullYear(), now.getMonth() + endOrMonths, now.getDate());
  const out: Occurrence[] = [];

  for (const event of events) {
    const fields = event.eventFields;
    if (!fields) continue;
    const [hour, minute] = parseTime(fields.startTime);

    if (fields.eventDate) {
      const base = parseLocalDate(fields.eventDate);
      if (!base) continue;
      base.setHours(hour, minute, 0, 0);
      if (base >= start && base <= end) {
        out.push({ event, iso: base.toISOString() });
      }
      continue;
    }

    if (fields.dayOfWeek && fields.dayOfWeek in DAY_INDEX) {
      const targetDow = DAY_INDEX[fields.dayOfWeek];
      const cursor = new Date(start);
      const offset = (targetDow - cursor.getDay() + 7) % 7;
      cursor.setDate(cursor.getDate() + offset);
      cursor.setHours(hour, minute, 0, 0);
      while (cursor <= end) {
        if (cursor >= start) {
          out.push({ event, iso: cursor.toISOString() });
        }
        cursor.setDate(cursor.getDate() + 7);
      }
    }
  }

  out.sort((a, b) => a.iso.localeCompare(b.iso));
  return out;
}

export { toIsoDate };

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
