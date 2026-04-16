/**
 * Events index page — lists all published events grouped by day-of-week.
 * Server component: fetches events and event categories in parallel, then
 * filters in-process by ?category= and ?q= before handing off to WeeklySchedule.
 */
import type { Metadata } from "next";
import { getClient } from "@/lib/apollo/client";
import { GET_EVENTS, GET_EVENT_CATEGORIES } from "@/lib/queries/events";
import type { EventsQueryResult, Event } from "@/types/event";
import EventsViews from "@/components/events/EventsViews";
import EventFilterBar from "@/components/events/EventFilterBar";
import { expandOccurrences } from "@/lib/utils/event-dates";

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
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { category, q } = await searchParams;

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
        />
      </div>

      <EventsViews
        events={events}
        occurrences={expandOccurrences(
          events,
          new Date(new Date().getFullYear(), 11, 31, 23, 59, 59),
          new Date(),
          // Include 6 months of past occurrences so users can navigate
          // backward through the weekly grid and see historical events.
          new Date(new Date().getFullYear(), new Date().getMonth() - 6, 1),
        ).map((o) => ({
          iso: o.iso,
          eventId: o.event.id,
        }))}
      />
    </div>
  );
}
