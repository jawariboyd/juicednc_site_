/**
 * Date resolution helpers for Event CPT records.
 *
 * Every event has a "next upcoming occurrence" in concrete local time — either
 * the one-off `eventDate` itself, or the next calendar date that matches the
 * recurring `dayOfWeek`. Callers sort by this resolved `Date` so one-offs and
 * recurring events can live on the same timeline (homepage, upcoming lists).
 */
import type { Event } from "@/types/event";

export const DAY_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/** Parses "HH:MM" or "HH:MM:SS" into [hour, minute]. Returns [0, 0] on failure. */
export function parseTime(raw: string | null | undefined): [number, number] {
  if (!raw) return [0, 0];
  const match = /^(\d{1,2}):(\d{2})/.exec(raw.trim());
  if (!match) return [0, 0];
  return [parseInt(match[1], 10), parseInt(match[2], 10)];
}

/** Parses "YYYY-MM-DD" into a local-midnight Date (avoids UTC off-by-one). */
export function parseLocalDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/**
 * Normalizes a raw dayOfWeek value into an array of valid weekday names.
 *
 * `eventFields.dayOfWeek` is served by ACF as either an array (new Checkbox
 * field) or — if a legacy record was saved before the Select→Checkbox flip —
 * a bare string. Accepts both shapes and drops any values that aren't canonical
 * weekday names, so downstream code can rely on the result being safe to
 * iterate and index into `DAY_INDEX`.
 */
export function normalizeDaysOfWeek(value: unknown): string[] {
  const arr = Array.isArray(value) ? value : value ? [value] : [];
  const out: string[] = [];
  for (const item of arr) {
    if (typeof item === "string" && item in DAY_INDEX) out.push(item);
  }
  return out;
}

/** Short three-letter label for a canonical weekday name. Falls back to the raw string. */
export function shortDay(day: string): string {
  return day.slice(0, 3);
}

/**
 * Human cadence label for a multi-day weekly event.
 *   []                            → ""
 *   ["Monday"]                    → "Every Monday"
 *   ["Monday","Wednesday"]        → "Every Mon & Wed"
 *   ["Monday","Wednesday","Friday"] → "Every Mon, Wed & Fri"
 */
export function formatCadence(days: string[]): string {
  if (days.length === 0) return "";
  if (days.length === 1) return `Every ${days[0]}`;
  const sorted = [...days].sort((a, b) => DAY_INDEX[a] - DAY_INDEX[b]);
  const shorts = sorted.map(shortDay);
  const last = shorts.pop();
  return `Every ${shorts.join(", ")} & ${last}`;
}

/**
 * Tests whether a calendar date satisfies a `monthly_ordinals` set.
 * Ordinals: "1".."5" and "last" (final occurrence of its weekday in the month).
 * An empty/null ordinal list means "no filter" → always true.
 */
export function matchesMonthlyOrdinals(
  date: Date,
  ordinals: string[] | null | undefined,
): boolean {
  if (!ordinals || ordinals.length === 0) return true;
  const dom = date.getDate();
  const ordinal = Math.floor((dom - 1) / 7) + 1; // 1..5
  // Days-in-month via day 0 of next month.
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const isLast = dom + 7 > daysInMonth;
  for (const raw of ordinals) {
    const token = String(raw).toLowerCase();
    if (token === "last") {
      if (isLast) return true;
      continue;
    }
    if (Number(token) === ordinal) return true;
  }
  return false;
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

  // One-off: use the explicit eventDate. Multi-day events keep surfacing
  // through their endDate — "day 2 of 3" still shows as upcoming.
  if (fields.eventDate) {
    const start = parseLocalDate(fields.eventDate);
    if (!start) return null;
    start.setHours(hour, minute, 0, 0);

    const endIso = fields.endDate ?? fields.eventDate;
    const end = parseLocalDate(endIso);
    const endCutoff = end ?? start;
    // "Past" when today is strictly after the final day of the run.
    if (endCutoff < startOfToday) return null;
    // If the run has already started, anchor the surfaced date to today so
    // list views sort it correctly among other in-progress events.
    return start < startOfToday ? new Date(startOfToday.getTime()) : start;
  }

  // Recurring: resolve each configured weekday to its next matching calendar
  // date (respecting monthly ordinals) and return the soonest.
  const days = normalizeDaysOfWeek(fields.dayOfWeek);
  if (days.length === 0) return null;

  let soonest: Date | null = null;
  for (const day of days) {
    const targetDow = DAY_INDEX[day];
    const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    const todayDow = candidate.getDay();
    const offset = (targetDow - todayDow + 7) % 7;
    // If target is today, keep today's occurrence — even if its start time
    // has already passed. It rolls forward on the natural day change.
    candidate.setDate(candidate.getDate() + offset);

    let resolved: Date | null = candidate;
    if (fields.monthlyOrdinals && fields.monthlyOrdinals.length > 0) {
      resolved = null;
      const probe = new Date(candidate);
      // 8 tries covers the worst case (5 ordinals + "last" + month-boundary headroom).
      for (let i = 0; i < 8; i++) {
        if (matchesMonthlyOrdinals(probe, fields.monthlyOrdinals)) {
          resolved = new Date(probe);
          break;
        }
        probe.setDate(probe.getDate() + 7);
      }
    }

    if (resolved && (!soonest || resolved < soonest)) soonest = resolved;
  }

  return soonest;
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
      const runStart = parseLocalDate(fields.eventDate);
      if (!runStart) continue;
      const runEnd = fields.endDate
        ? parseLocalDate(fields.endDate) ?? runStart
        : runStart;
      // Emit one occurrence per day in the run so calendar/week views surface
      // each day of a multi-day festival, not just day 1.
      const cursor = new Date(runStart);
      cursor.setHours(hour, minute, 0, 0);
      const cutoff = new Date(runEnd);
      cutoff.setHours(hour, minute, 0, 0);
      while (cursor <= cutoff) {
        if (cursor >= start && cursor <= end) {
          out.push({ event, iso: cursor.toISOString() });
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      continue;
    }

    const days = normalizeDaysOfWeek(fields.dayOfWeek);
    for (const day of days) {
      const targetDow = DAY_INDEX[day];
      const cursor = new Date(start);
      const offset = (targetDow - cursor.getDay() + 7) % 7;
      cursor.setDate(cursor.getDate() + offset);
      cursor.setHours(hour, minute, 0, 0);
      while (cursor <= end) {
        if (cursor >= start && matchesMonthlyOrdinals(cursor, fields.monthlyOrdinals)) {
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
