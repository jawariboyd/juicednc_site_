/**
 * Header — site-wide header, three rows:
 *   1. Utility strip (brand-green)   — socials · promo · account/basket
 *   2. Main bar                      — logo · search · account · basket
 *   3. Nav row                       — categories (centered) · CTA · visit link
 */
import Link from "next/link";
import Nav from "./Nav";
import Logo from "./Logo";
import { getClient } from "@/lib/apollo/client";
import { GET_SITE_SETTINGS } from "@/lib/queries/site-settings";
import type { SiteSettingsQueryResult } from "@/types/site-settings";

const DEFAULT_ANNOUNCEMENT = "Open daily · Two Raleigh locations";
const THURSDAY_ANNOUNCEMENT = "Open Mic Tonight at 8PM! · 434 Hill St ";

/** Returns true if it's currently Thursday in the shop's local timezone (NC). */
function isThursdayInRaleigh(now: Date = new Date()): boolean {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "America/New_York",
  }).format(now);
  return weekday === "Thursday";
}

export default async function Header() {
  let announcement = DEFAULT_ANNOUNCEMENT;
  try {
    const { data } = await getClient().query<SiteSettingsQueryResult>({
      query: GET_SITE_SETTINGS,
    });
    const fromWp = data?.siteSettings?.siteSettingsFields?.headerAnnouncement?.trim();
    if (fromWp) announcement = fromWp;
  } catch {
    // WP unreachable or Site Settings options page not configured yet —
    // fall back to the default copy so the header always renders.
  }

  // Thursday-specific override. Note: announcement freshness is bounded by the
  // current page's `revalidate` window, so it may lag the actual day rollover
  // by up to that interval.
  if (isThursdayInRaleigh()) {
    announcement = THURSDAY_ANNOUNCEMENT;
  }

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
          <p className="flex-1 min-w-0 truncate text-center uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[0.6rem] sm:text-[0.66rem] px-3">
            {announcement}
          </p>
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
