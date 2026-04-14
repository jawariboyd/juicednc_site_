/**
 * Header — site-wide header, three rows:
 *   1. Utility strip (brand-green)   — socials · promo · account/basket
 *   2. Main bar                      — logo · search · account · basket
 *   3. Nav row                       — categories (centered) · CTA · visit link
 */
import Link from "next/link";
import Nav from "./Nav";
import CartButton from "./CartButton";
import Logo from "./Logo";

export default function Header() {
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
            <a href="#" aria-label="Pinterest" className="hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2.1.1-3l1.3-5.6s-.3-.7-.3-1.7c0-1.6.9-2.8 2.1-2.8 1 0 1.5.7 1.5 1.6 0 1-.6 2.5-1 3.9-.3 1.1.6 2 1.7 2 2.1 0 3.6-2.2 3.6-5.3 0-2.8-2-4.7-4.8-4.7-3.3 0-5.2 2.4-5.2 5 0 1 .4 2 .9 2.6a.4.4 0 0 1 .1.4l-.3 1.3c0 .2-.2.3-.4.2-1.4-.6-2.2-2.7-2.2-4.3 0-3.5 2.5-6.8 7.4-6.8 3.9 0 6.9 2.8 6.9 6.5 0 3.9-2.4 7-5.8 7-1.1 0-2.2-.6-2.6-1.3l-.7 2.8c-.3 1-1 2.3-1.5 3.1A10 10 0 1 0 12 2Z"/></svg>
            </a>
          </div>
          <p className="hidden sm:block uppercase tracking-[0.2em] text-[0.66rem]">
            Free local pickup on orders $25+ · Shipping NC-wide
          </p>
          <div className="flex items-center gap-5 text-brand-cream/90">
            <Link href="/account" className="hidden md:flex items-center gap-1.5 hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-3.5 h-3.5"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" strokeLinecap="round"/></svg>
              <span className="uppercase tracking-[0.16em]">Sign in</span>
            </Link>
            <Link href="/events" className="hidden md:inline uppercase tracking-[0.16em] hover:text-white transition-colors">
              Events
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
              placeholder="Search teas, herbs, skincare…"
              className="flex-1 bg-transparent placeholder:text-brand-bark/40 text-brand-ink text-sm focus:outline-none"
              aria-label="Search the shop"
            />
            <kbd className="hidden lg:inline-block text-[0.65rem] tracking-[0.18em] text-brand-bark/50 uppercase border rule px-1.5 py-0.5">⌘ K</kbd>
          </form>

          <div className="ml-auto flex items-center gap-1">
            <CartButton />
          </div>
        </div>
      </div>

      {/* 3 — nav row */}
      <div className="border-b rule bg-brand-cream">
        <div className="container mx-auto px-6 h-12 flex items-center gap-6">
          <Nav />
          <div className="hidden lg:flex items-center gap-4 ml-auto shrink-0">
            <Link
              href="/wholesale"
              className="inline-flex items-center gap-2 bg-brand-green hover:bg-brand-bark text-brand-cream text-xs font-semibold tracking-[0.18em] uppercase px-4 py-2 transition-colors"
            >
              Join the Shelf
            </Link>
            <Link
              href="/visit"
              className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-bark hover:text-brand-green transition-colors"
            >
              Visit us
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
