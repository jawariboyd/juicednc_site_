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

  return (
    <header className="sticky top-0 z-40 bg-brand-cream">
      {/* 1 — utility strip */}
      <div className="bg-brand-green text-brand-cream">
        <div className="container mx-auto px-6 h-9 flex items-center justify-between text-[0.72rem] tracking-[0.1em]">
          <div className="flex items-center gap-3 text-brand-cream/90">
            <a href="#" aria-label="Instagram" className="hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r="0.8" fill="currentColor"/></svg>
            </a>
            <a href="#" aria-label="Facebook" className="hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2C16.4 3.1 15.4 3 14.2 3c-2.5 0-4.2 1.5-4.2 4.3v2.5H7.3V13H10v8h3.5Z"/></svg>
            </a>
         
          </div>
          <p className="hidden sm:block uppercase tracking-[0.2em] text-[0.66rem]">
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
        <div className="container mx-auto px-6 h-20 md:h-24 flex items-center gap-6">
          <Logo />

          {/* Search (visual — wired later) */}
          <form
            role="search"
            className="hidden md:flex flex-1 max-w-2xl mx-auto items-center gap-2 border-b-2 border-brand-bark/25 focus-within:border-brand-green transition-colors pb-2"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-brand-bark/60">
              <circle cx="11" cy="11" r="7"/>
              <path d="m20 20-3.5-3.5" strokeLinecap="round"/>
            </svg>
            <input
              type="search"
              placeholder="Search the herb library…"
              className="flex-1 bg-transparent placeholder:text-brand-bark/40 text-brand-ink text-sm focus:outline-none"
              aria-label="Search the site"
            />
            <kbd className="hidden lg:inline-block text-[0.65rem] tracking-[0.18em] text-brand-bark/50 uppercase border rule px-1.5 py-0.5">⌘ K</kbd>
          </form>

        </div>
      </div>

      {/* 3 — nav row */}
      <div className="border-b rule bg-brand-cream">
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
