/**
 * Footer — site-wide footer.
 *
 * Cream/paper background (matches site surface) with four editorial columns:
 * brand & hours, shop, learn, visit. Bottom row carries fine print + inline
 * newsletter signup (non-functional styling pass — wiring comes later).
 */
import Link from "next/link";
import Logo from "./Logo";
import { LOCATIONS } from "@/lib/locations";

const SHOP_LINKS = [
  { href: "/shop?category=teas", label: "Teas" },
  { href: "/shop?category=herbs", label: "Bulk Herbs" },
  { href: "/shop?category=supplements", label: "Supplements" },
  { href: "/shop?category=skincare", label: "Skincare" },
  { href: "/shop", label: "Shop All" },
];

const LEARN_LINKS = [
  { href: "/herbs", label: "Herb Library" },
  { href: "/events", label: "Workshops & Events" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "Our Story" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-brand-cream text-brand-ink border-t rule">
      {/* Newsletter band */}
      <div id="newsletter" className="border-b rule">
        <div className="container mx-auto px-6 py-10 md:py-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-xl">
            <p className="eyebrow mb-3">The Quiet Shelf</p>
            <h2 className="font-display text-3xl md:text-4xl text-brand-bark leading-[1.05]">
              A short letter, once a month —<br />
              <span className="italic">seasonal herbs, new arrivals, small rituals.</span>
            </h2>
          </div>
          <form className="flex flex-col sm:flex-row gap-2 w-full md:w-auto" aria-label="Newsletter signup">
            <input
              type="email"
              required
              placeholder="your@email.com"
              className="flex-1 md:w-72 px-4 py-3 bg-transparent border-b-2 border-brand-bark/30 focus:border-brand-green focus:outline-none text-brand-ink placeholder:text-brand-bark/40"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-brand-bark text-brand-cream hover:bg-brand-green transition-colors text-sm font-medium tracking-wider uppercase"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Main grid */}
      <div className="container mx-auto px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
          <Logo />
          <p className="text-sm leading-relaxed text-brand-bark/80 max-w-xs">
            A neighborhood apothecary in coastal North Carolina — herbs, teas,
            supplements, and skincare for everyday small rituals.
          </p>
          <div className="pt-2">
            <p className="eyebrow mb-2">Store hours</p>
            <dl className="text-sm text-brand-bark/80 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt>Mon–Fri</dt><dd>7AM – 7PM</dd>
              <dt>Saturday</dt><dd>7AM – 7PM</dd>
              <dt>Sunday</dt><dd>Closed</dd>
            </dl>
          </div>
        </div>

        <div>
          <p className="eyebrow mb-4">Shop</p>
          <ul className="space-y-2.5">
            {SHOP_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="text-sm text-brand-bark/80 hover:text-brand-green transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4">Learn</p>
          <ul className="space-y-2.5">
            {LEARN_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="text-sm text-brand-bark/80 hover:text-brand-green transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Link
            href="/visit"
            className="eyebrow mb-4 inline-block hover:text-brand-green transition-colors"
          >
            Visit
          </Link>
          <div className="space-y-5">
            {LOCATIONS.map((loc) => (
              <address
                key={loc.label}
                className="not-italic text-sm text-brand-bark/80 leading-relaxed"
              >
                <p className="font-semibold text-brand-bark">{loc.label}</p>
                <p>{loc.address}</p>
                <p>{loc.cityStateZip}</p>
                <p className="mt-1">
                  <a
                    href={loc.phoneHref}
                    className="hover:text-brand-green transition-colors"
                  >
                    {loc.phone}
                  </a>
                </p>
              </address>
            ))}
            <p className="text-sm text-brand-bark/80">
              <a
                href="mailto:support@juicednc.com"
                className="hover:text-brand-green transition-colors"
              >
                support@juicednc.com
              </a>
            </p>
          </div>
          <div className="mt-4 flex items-center gap-3 text-brand-bark/70">
            <a href="https://www.instagram.com/juicednc_backup/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-brand-green transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>
            </a>
            <a href="https://www.facebook.com/juicedjourney/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-brand-green transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2C16.4 3.1 15.4 3 14.2 3c-2.5 0-4.2 1.5-4.2 4.3v2.5H7.3V13H10v8h3.5Z"/></svg>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t rule">
        <div className="container mx-auto px-6 py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-brand-bark/60">
          <p>© {year} Juiced! Made with care in Raleigh.</p>
          <p className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-brand-green transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-brand-green transition-colors">Terms</Link>
            <span className="italic font-display text-brand-bark/50">est. 2026</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
