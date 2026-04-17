/**
 * Events index page — lists all published events grouped by day-of-week.
 * Server component: fetches events and event categories in parallel, then
 * filters in-process by URL params (category, q, from, to, when, cost)
 * before handing off to EventsViews.
 */
import type { Metadata } from "next";
import { getClient } from "@/lib/apollo/client";
import { GET_EVENTS, GET_EVENT_CATEGORIES } from "@/lib/queries/events";
import type { EventsQueryResult, Event } from "@/types/event";
import EventsViews from "@/components/events/EventsViews";
import EventFilterBar from "@/components/events/EventFilterBar";
import { expandOccurrences, parseLocalDate } from "@/lib/utils/event-dates";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Events",
  description:
    "Weekly classes, tastings, and workshops at Juiced! — see what's happening this week.",
};

interface EventCategoryNode {
  name: string;
  slug: string;
  count: number;
}

interface EventCategoriesResult {
  eventCategories: {
    nodes: EventCategoryNode[];
  };
}

interface EventsPageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
    from?: string;
    to?: string;
    when?: string;
    cost?: string;
  }>;
}

/**
 * "Free" = null/empty, literal "free", or any zero-dollar string ("0", "$0",
 * "0.00"). Everything else counts as paid.
 */
function isFreeCost(cost: string | null | undefined): boolean {
  if (!cost) return true;
  const normalized = cost.trim().toLowerCase().replace(/[\s$]/g, "");
  if (normalized === "") return true;
  if (normalized.includes("free")) return true;
  if (/^0+(\.0+)?$/.test(normalized)) return true;
  return false;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { category, q, from, to, when, cost } = await searchParams;

  const normalizedWhen: "today" | "tomorrow" | null =
    when === "today" || when === "tomorrow" ? when : null;
  const normalizedCost: "free" | "paid" | null =
    cost === "free" || cost === "paid" ? cost : null;

  let events: Event[] = [];
  let categories: EventCategoryNode[] = [];

  try {
    const [eventsResult, categoriesResult] = await Promise.all([
      getClient().query<EventsQueryResult>({
        query: GET_EVENTS,
        variables: { first: 100 },
      }),
      getClient().query<EventCategoriesResult>({
        query: GET_EVENT_CATEGORIES,
      }),
    ]);

    events = eventsResult.data?.events.nodes ?? [];
    categories = categoriesResult.data?.eventCategories.nodes ?? [];
  } catch {
    // Gracefully handle missing data — pages render empty until content is added.
  }

  if (category) {
    events = events.filter((event) =>
      event.eventCategories.nodes.some((cat) => cat.slug === category)
    );
  }

  if (q?.trim()) {
    const query = q.trim().toLowerCase();
    events = events.filter(
      (event) =>
        event.title.toLowerCase().includes(query) ||
        event.excerpt?.toLowerCase().includes(query) ||
        event.eventFields?.location?.toLowerCase().includes(query)
    );
  }

  if (normalizedCost) {
    events = events.filter((event) => {
      const free = isFreeCost(event.eventFields?.cost);
      return normalizedCost === "free" ? free : !free;
    });
  }

  // Resolve the occurrence window.
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);

  let windowStart: Date = startOfMonth;
  let windowEnd: Date = endOfYear;

  if (normalizedWhen === "today") {
    windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    windowEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
    );
  } else if (normalizedWhen === "tomorrow") {
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    windowStart = t;
    windowEnd = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 23, 59, 59);
  } else {
    const fromDate = from ? parseLocalDate(from) : null;
    const toDate = to ? parseLocalDate(to) : null;
    if (fromDate) windowStart = fromDate;
    if (toDate) {
      windowEnd = new Date(
        toDate.getFullYear(),
        toDate.getMonth(),
        toDate.getDate(),
        23,
        59,
        59,
      );
    }
  }

  const occurrences = expandOccurrences(events, windowEnd, now, windowStart);

  // Date-filter the events list too, so views that render per-event (not
  // per-occurrence) don't include events with nothing in the window.
  if (normalizedWhen || from || to) {
    const idsWithOccurrence = new Set(occurrences.map((o) => o.event.id));
    events = events.filter((e) => idsWithOccurrence.has(e.id));
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-brand-bark mb-2">Events</h1>
      <p className="text-gray-500 mb-8">
        Our weekly calendar of classes, tastings, and community gatherings.
      </p>

      <div className="mb-8">
        <EventFilterBar
          categories={categories}
          activeCategory={category ?? null}
          activeQuery={q ?? ""}
          activeFrom={from ?? ""}
          activeTo={to ?? ""}
          activeWhen={normalizedWhen}
          activeCost={normalizedCost}
        />
      </div>

      <EventsViews
        events={events}
        occurrences={occurrences.map((o) => ({
          iso: o.iso,
          eventId: o.event.id,
        }))}
      />
    </div>
  );
}
