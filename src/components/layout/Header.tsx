/**
 * Header — site-wide header, three rows:
 *   1. Utility strip (brand-green)   — socials · promo · account/basket
 *   2. Main bar                      — logo · search · account · basket
 *   3. Nav row                       — categories (centered) · CTA · visit link
 */
import Link from "next/link";
import Nav from "./Nav";
import Logo from "./Logo";
import AnnouncementRotator from "./AnnouncementRotator";
import { getClient } from "@/lib/apollo/client";
import { GET_SITE_SETTINGS } from "@/lib/queries/site-settings";
import { GET_SITE_ANNOUNCEMENTS } from "@/lib/queries/site-announcements";
import { GET_EVENTS } from "@/lib/queries/events";
import { resolveActiveAnnouncements } from "@/lib/utils/site-announcements";
import type { SiteSettingsQueryResult } from "@/types/site-settings";
import type { SiteAnnouncementsQueryResult } from "@/types/site-announcement";
import type { EventsQueryResult } from "@/types/event";

const DEFAULT_ANNOUNCEMENT = "Open daily · Two Raleigh locations";

export default async function Header() {
  const client = getClient();
  const [settingsResult, announcementsResult, eventsResult] = await Promise.all([
    client
      .query<SiteSettingsQueryResult>({ query: GET_SITE_SETTINGS })
      .catch(() => null),
    client
      .query<SiteAnnouncementsQueryResult>({ query: GET_SITE_ANNOUNCEMENTS })
      .catch(() => null),
    client
      .query<EventsQueryResult>({ query: GET_EVENTS })
      .catch(() => null),
  ]);

  // Freshness is bounded by the current page's `revalidate` window, so the
  // shown copy can lag a schedule boundary by up to that interval.
  const active = resolveActiveAnnouncements(
    announcementsResult?.data?.siteAnnouncements?.nodes ?? [],
    eventsResult?.data?.events?.nodes ?? [],
  );

  const fallback =
    settingsResult?.data?.siteSettings?.siteSettingsFields?.headerAnnouncement?.trim() ||
    DEFAULT_ANNOUNCEMENT;

  const items =
    active.length > 0
      ? active.map((a) => ({ text: a.text, key: a.key }))
      : [{ text: fallback, key: "fallback" }];

  return (
    <header className="sticky top-0 z-40 bg-brand-cream">
      {/* 1 — utility strip */}
      <div className="bg-brand-green text-brand-cream">
        <div className="container mx-auto px-6 h-9 flex items-center justify-between text-[0.72rem] tracking-[0.1em]">
          {/* Invisible spacer mirrors the right-side links so the announcement
              stays visually centered. */}
          <div aria-hidden="true" className="hidden md:flex items-center gap-5 invisible">
            <span className="uppercase tracking-[0.16em]">Events</span>
            <span className="uppercase tracking-[0.16em]">Visit</span>
          </div>
          <AnnouncementRotator items={items} />
          <div className="flex items-center gap-5 text-brand-cream/90">
            <Link href="/events" className="hidden md:inline uppercase tracking-[0.16em] hover:text-white transition-colors">
              Events
            </Link>
            <Link href="/visit" className="hidden md:inline uppercase tracking-[0.16em] hover:text-white transition-colors">
              Visit
            </Link>
          </div>
        </div>
      </div>

      {/* 2 — main bar */}
      <div className="border-b rule bg-brand-cream">
        <div className="container mx-auto px-6 h-24 md:h-28 flex items-center gap-6">
          <Logo />

          {/* Desktop search — native GET form submits to /search?q=… which
              searches herbs, menu items, and events. */}
          <form
            role="search"
            action="/search"
            method="get"
            className="hidden md:flex flex-1 max-w-2xl mx-auto items-center gap-2 border-b-2 border-brand-bark/25 focus-within:border-brand-green transition-colors pb-2"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-brand-bark/60">
              <circle cx="11" cy="11" r="7"/>
              <path d="m20 20-3.5-3.5" strokeLinecap="round"/>
            </svg>
            <input
              type="search"
              name="q"
              placeholder="Search herbs, menu, events…"
              className="flex-1 bg-transparent placeholder:text-brand-bark/40 text-brand-ink text-sm focus:outline-none"
              aria-label="Search the site"
            />
          </form>

          {/* Mobile-only search + nav — sit beside the logo on the same row.
              On desktop the nav lives in row 3 below; these are hidden. */}
          <div className="md:hidden ml-auto flex items-center gap-2">
            <Link
              href="/search"
              aria-label="Search the site"
              className="flex items-center justify-center w-10 h-10 text-brand-bark hover:text-brand-green transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5">
                <circle cx="11" cy="11" r="7"/>
                <path d="m20 20-3.5-3.5" strokeLinecap="round"/>
              </svg>
            </Link>
            <Nav />
          </div>
        </div>
      </div>

      {/* 3 — nav row (desktop only) */}
      <div className="hidden md:block border-b rule bg-brand-cream">
        <div className="container mx-auto px-6 h-12 flex items-center gap-6">
          <Nav />
          <div className="hidden lg:flex items-center gap-4 ml-auto shrink-0">
            <Link
              href="/visit"
              className="inline-flex items-center gap-2 bg-brand-green hover:bg-brand-bark text-brand-cream text-xs font-semibold tracking-[0.18em] uppercase px-4 py-2 transition-colors"
            >
              Visit us
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
