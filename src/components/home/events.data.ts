/**
 * Placeholder event data for the homepage EventsStrip.
 * Replace with a WPGraphQL query against a WP "event" CPT when ready.
 */
import type { StoreEvent } from "@/types/event";

export const UPCOMING_EVENTS: StoreEvent[] = [
  {
    id: "evt-1",
    title: "Coastal Herb Walk at Airlie Gardens",
    date: "2026-05-02T09:00:00-04:00",
    location: "Airlie Gardens · Wilmington",
    summary:
      "A slow morning walk with herbalist June to identify spring natives — yarrow, plantain, wild mint. Tea and biscuits to follow.",
    tag: "walk",
    href: "/events/coastal-herb-walk",
  },
  {
    id: "evt-2",
    title: "Oolong Tasting: Four Roasts, Four Stories",
    date: "2026-04-27T18:30:00-04:00",
    location: "The Shop · Front Street",
    summary:
      "Side-by-side tasting of four oolongs from a single Taiwanese farm, ordered by roast depth. Limit 12 guests.",
    tag: "tasting",
    href: "/events/oolong-tasting",
  },
  {
    id: "evt-3",
    title: "Make-Your-Own Tincture Workshop",
    date: "2026-05-11T14:00:00-04:00",
    location: "The Shop · Back Room",
    summary:
      "Bring a mason jar. Leave with a labeled two-month tincture of elderberry, tulsi, or lemon balm — you choose.",
    tag: "workshop",
    href: "/events/tincture-workshop",
  },
  {
    id: "evt-4",
    title: "Riverfront Farmers Market Pop-up",
    date: "2026-05-18T08:00:00-04:00",
    location: "Riverfront Park · Wilmington",
    summary:
      "Find us at our Saturday market booth with new seasonal teas, iced herbal sodas, and a few retired blends.",
    tag: "market",
    href: "/events/riverfront-market",
  },
  {
    id: "evt-5",
    title: "Introduction to Adaptogens — an Evening Class",
    date: "2026-05-23T19:00:00-04:00",
    location: "The Shop · Upstairs",
    summary:
      "A plain-language primer on ashwagandha, rhodiola, tulsi, and reishi — how they work, when they don't, and how to start.",
    tag: "class",
    href: "/events/intro-to-adaptogens",
  },
];
