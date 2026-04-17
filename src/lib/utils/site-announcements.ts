/**
 * Resolves the active header-announcement(s) for the current moment.
 *
 * Scheduling is evaluated in America/New_York so the announcement rolls over
 * on the shop's clock regardless of the Vercel region.
 *
 * Sources, highest priority first:
 *   1. Active site_announcement post — hard override, single item, no rotation.
 *   2. Event CPT posts with showAsAnnouncement = true that fall on today's
 *      Raleigh date — all day long, regardless of event startTime/endTime.
 *      Multiple matches rotate client-side.
 */
import type { SiteAnnouncement } from "@/types/site-announcement";
import type { Event } from "@/types/event";
import {
  DAY_INDEX,
  matchesMonthlyOrdinals,
  normalizeDaysOfWeek,
  parseLocalDate,
  parseTime,
} from "@/lib/utils/event-dates";

const TIMEZONE = "America/New_York";

export interface ActiveAnnouncement {
  /** Text to display. */
  text: string;
  /** Where the copy came from — useful for debugging + React key stability. */
  source: "site" | "event";
  /** Stable identifier for React keys in the rotator. */
  key: string;
}

interface RaleighNow {
  /** "YYYY-MM-DD" in Raleigh time. */
  dateIso: string;
  /** "Sunday"…"Saturday" in Raleigh time. */
  weekday: string;
  /** Minutes past midnight, Raleigh time. */
  minutes: number;
}

function resolveRaleighNow(now: Date): RaleighNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = parseInt(get("hour"), 10);
  // Intl returns "24" for midnight in some runtimes; normalize to 0.
  const normalizedHour = hour === 24 ? 0 : hour;

  return {
    dateIso: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday"),
    minutes: normalizedHour * 60 + parseInt(get("minute"), 10),
  };
}

function inWindow(
  nowMinutes: number,
  start: string | null,
  end: string | null,
): boolean {
  if (start) {
    const [sh, sm] = parseTime(start);
    if (nowMinutes < sh * 60 + sm) return false;
  }
  if (end) {
    const [eh, em] = parseTime(end);
    if (nowMinutes >= eh * 60 + em) return false;
  }
  return true;
}

/** First site_announcement whose schedule matches `raleigh`, else null. */
function pickActiveSiteAnnouncement(
  announcements: SiteAnnouncement[],
  raleigh: RaleighNow,
): SiteAnnouncement | null {
  for (const announcement of announcements) {
    const fields = announcement.siteAnnouncementFields;
    if (!fields) continue;

    if (fields.eventDate) {
      const start = fields.eventDate.slice(0, 10);
      const end = fields.endDate ? fields.endDate.slice(0, 10) : start;
      if (raleigh.dateIso < start || raleigh.dateIso > end) continue;
    } else if (fields.dayOfWeek) {
      if (!(fields.dayOfWeek in DAY_INDEX)) continue;
      if (fields.dayOfWeek !== raleigh.weekday) continue;
    }

    if (!inWindow(raleigh.minutes, fields.startTime, fields.endTime)) continue;

    return announcement;
  }
  return null;
}

/** Whether an event occurs on the Raleigh-local date described by `raleigh`. */
function isEventActiveToday(event: Event, raleigh: RaleighNow): boolean {
  const fields = event.eventFields;
  if (!fields) return false;

  if (fields.eventDate) {
    const start = fields.eventDate.slice(0, 10);
    const end = fields.endDate ? fields.endDate.slice(0, 10) : start;
    return raleigh.dateIso >= start && raleigh.dateIso <= end;
  }

  const days = normalizeDaysOfWeek(fields.dayOfWeek);
  if (days.length === 0) return false;
  if (!days.includes(raleigh.weekday)) return false;

  // Monthly ordinals narrow a weekly recurrence to specific week-of-month
  // positions. Evaluate against the Raleigh-local date so "last Tuesday"
  // doesn't drift across the date boundary for UTC-based servers.
  const raleighDate = parseLocalDate(raleigh.dateIso);
  if (!raleighDate) return false;
  return matchesMonthlyOrdinals(raleighDate, fields.monthlyOrdinals);
}

/** Minutes-past-midnight for the start_time of an event, or Infinity if unset. */
function eventStartMinutes(event: Event): number {
  const raw = event.eventFields?.startTime;
  if (!raw) return Number.POSITIVE_INFINITY;
  const [h, m] = parseTime(raw);
  return h * 60 + m;
}

/**
 * Returns the ordered list of announcements active right now.
 *
 * If a site_announcement is active, it short-circuits and is the only entry.
 * Otherwise every event with showAsAnnouncement whose occurrence falls on
 * today's Raleigh date is included, earlier start_time first.
 */
export function resolveActiveAnnouncements(
  siteAnnouncements: SiteAnnouncement[],
  events: Event[],
  now: Date = new Date(),
): ActiveAnnouncement[] {
  const raleigh = resolveRaleighNow(now);

  const siteOverride = pickActiveSiteAnnouncement(siteAnnouncements, raleigh);
  if (siteOverride) {
    const text = siteOverride.title?.trim();
    if (text) {
      return [{ text, source: "site", key: `site:${siteOverride.id}` }];
    }
  }

  const matchedEvents = events.filter(
    (event) =>
      event.eventFields?.showAsAnnouncement === true &&
      isEventActiveToday(event, raleigh),
  );

  matchedEvents.sort((a, b) => eventStartMinutes(a) - eventStartMinutes(b));

  const items: ActiveAnnouncement[] = [];
  for (const event of matchedEvents) {
    const raw =
      event.eventFields?.announcementText?.trim() || event.title?.trim() || "";
    if (!raw) continue;
    items.push({ text: raw, source: "event", key: `event:${event.id}` });
  }
  return items;
}
