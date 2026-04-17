/**
 * Nav — primary site navigation.
 *
 * Desktop: inline links with an animated underline on the active route.
 * Mobile: hamburger opens a full-width drawer with staggered reveal.
 */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { LOCATIONS } from "@/lib/locations";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu Highlights" },
  { href: "/visit", label: "Visit" },
  { href: "/events", label: "Events" },
  { href: "/herbs", label: "Herb Library" },
];

interface OrderLink {
  service: "DoorDash" | "Uber Eats";
  location: string;
  href: string;
}

/** Flatten LOCATIONS into per-service per-location order links. */
function getOrderLinks(): OrderLink[] {
  const out: OrderLink[] = [];
  for (const loc of LOCATIONS) {
    if (loc.doorDashUrl) {
      out.push({ service: "DoorDash", location: loc.label, href: loc.doorDashUrl });
    }
    if (loc.uberEatsUrl) {
      out.push({ service: "Uber Eats", location: loc.label, href: loc.uberEatsUrl });
    }
  }
  return out;
}

export default function Nav() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [isMobileOrderOpen, setIsMobileOrderOpen] = useState(false);
  const orderRef = useRef<HTMLLIElement | null>(null);
  const orderLinks = getOrderLinks();

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // Close the desktop Order dropdown on outside click or Escape.
  useEffect(() => {
    if (!isOrderOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!orderRef.current?.contains(e.target as Node)) setIsOrderOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOrderOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOrderOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav aria-label="Main navigation" className="flex-1 md:flex md:justify-center">
      {/* Desktop */}
      <ul className="hidden md:flex items-center justify-center gap-7 lg:gap-9">
        {NAV_LINKS.slice(0, 1).map(({ href, label }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "relative py-3 text-xs font-semibold tracking-[0.18em] uppercase transition-colors",
                  active ? "text-brand-green" : "text-brand-bark hover:text-brand-green"
                )}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 right-0 -bottom-[1px] h-[2px] bg-brand-green transition-transform origin-center",
                    active ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </Link>
            </li>
          );
        })}
        {orderLinks.length > 0 && (
          <li ref={orderRef} className="relative">
            <button
              type="button"
              onClick={() => setIsOrderOpen((o) => !o)}
              aria-expanded={isOrderOpen}
              aria-haspopup="true"
              className="relative py-3 text-xs font-semibold tracking-[0.18em] uppercase text-brand-bark hover:text-brand-green transition-colors flex items-center gap-1"
            >
              Order Online
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
                className={cn(
                  "w-3 h-3 transition-transform",
                  isOrderOpen ? "rotate-180" : "rotate-0"
                )}
              >
                <path d="M3 5l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {isOrderOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 w-64 bg-white border rule shadow-lg z-50"
              >
                {Array.from(new Set(orderLinks.map((l) => l.service))).map(
                  (service) => {
                    return (
                      <div key={service} className="py-2 border-b rule last:border-b-0">
                        <div className="px-3 pb-1">
                          <p className="text-[10px] uppercase tracking-[0.18em] text-brand-bark/55">
                            {service}
                          </p>
                        </div>
                        <ul>
                          {orderLinks
                            .filter((l) => l.service === service)
                            .map((l) => (
                              <li key={`${l.service}-${l.location}`}>
                                <a
                                  href={l.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setIsOrderOpen(false)}
                                  className="block px-3 py-2 text-sm text-brand-bark hover:bg-brand-cream hover:text-brand-green transition-colors"
                                  role="menuitem"
                                >
                                  {l.location}
                                </a>
                              </li>
                            ))}
                        </ul>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </li>
        )}

        {NAV_LINKS.slice(1).map(({ href, label }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "relative py-3 text-xs font-semibold tracking-[0.18em] uppercase transition-colors",
                  active ? "text-brand-green" : "text-brand-bark hover:text-brand-green"
                )}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 right-0 -bottom-[1px] h-[2px] bg-brand-green transition-transform origin-center",
                    active ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Mobile hamburger */}
      <button
        className="md:hidden p-2 -mr-2 text-brand-bark"
        onClick={() => setIsMenuOpen((o) => !o)}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        aria-label="Toggle navigation menu"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-6 h-6">
          {isMenuOpen ? (
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          ) : (
            <>
              <path d="M4 8h16" strokeLinecap="round" />
              <path d="M4 16h16" strokeLinecap="round" />
            </>
          )}
        </svg>
      </button>

      {/* Mobile drawer */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-0 z-50 bg-brand-paper bg-grain md:hidden animate-[juiced-fade-in_200ms_ease-out] overflow-y-auto"
          style={{ animationFillMode: "both" }}
        >
          <button
            onClick={() => setIsMenuOpen(false)}
            aria-label="Close navigation menu"
            className="absolute top-5 right-5 p-2 text-brand-bark hover:text-brand-green transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-7 h-7">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <ul className="px-6 pt-20 pb-10 flex flex-col gap-1">
            {NAV_LINKS.slice(0, 1).map(({ href, label }) => {
              const active = isActive(href);
              return (
                <li
                  key={href}
                  className="opacity-0 translate-y-2 animate-[juiced-rise_420ms_ease-out_forwards]"
                  style={{ animationDelay: `40ms` }}
                >
                  <Link
                    href={href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "block py-4 font-display text-4xl border-b rule",
                      active ? "text-brand-green" : "text-brand-bark"
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
            {orderLinks.length > 0 && (
              <li
                className="opacity-0 translate-y-2 animate-[juiced-rise_420ms_ease-out_forwards]"
                style={{ animationDelay: `80ms` }}
              >
                <button
                  type="button"
                  onClick={() => setIsMobileOrderOpen((o) => !o)}
                  aria-expanded={isMobileOrderOpen}
                  className="w-full flex items-center justify-between py-4 font-display text-4xl border-b rule text-brand-bark"
                >
                  <span>Order Online</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                    className={cn(
                      "w-6 h-6 transition-transform",
                      isMobileOrderOpen ? "rotate-180" : "rotate-0"
                    )}
                  >
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {isMobileOrderOpen && (
                  <div className="py-3 space-y-4 border-b rule">
                    {Array.from(new Set(orderLinks.map((l) => l.service))).map(
                      (service) => {
                        return (
                          <div key={service}>
                            <p className="text-xs uppercase tracking-[0.18em] text-brand-bark/55 mb-1">
                              {service}
                            </p>
                            <ul className="pl-1">
                              {orderLinks
                                .filter((l) => l.service === service)
                                .map((l) => (
                                  <li key={`${l.service}-${l.location}`}>
                                    <a
                                      href={l.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => setIsMenuOpen(false)}
                                      className="block py-2 text-lg text-brand-bark hover:text-brand-green transition-colors"
                                    >
                                      {l.location}
                                    </a>
                                  </li>
                                ))}
                            </ul>
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </li>
            )}
            {NAV_LINKS.slice(1).map(({ href, label }, i) => {
              const active = isActive(href);
              return (
                <li
                  key={href}
                  className="opacity-0 translate-y-2 animate-[juiced-rise_420ms_ease-out_forwards]"
                  style={{ animationDelay: `${140 + i * 60}ms` }}
                >
                  <Link
                    href={href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "block py-4 font-display text-4xl border-b rule",
                      active ? "text-brand-green" : "text-brand-bark"
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="px-6 mt-8 mb-12">
            <p className="eyebrow mb-3">Come stop in</p>
            <ul className="divide-y rule border-t border-b rule">
              {LOCATIONS.map((loc) => (
                <li key={loc.slug} className="py-3">
                  <Link
                    href={`/visit#${loc.slug}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="block group"
                  >
                    <p className="font-display text-xl text-brand-bark group-hover:text-brand-green transition-colors">
                      {loc.label}
                    </p>
                    <p className="text-sm text-brand-bark/75 mt-0.5">
                      {loc.address} · {loc.cityStateZip}
                    </p>
                  </Link>
                  <div className="mt-2 flex items-center gap-4 text-xs uppercase tracking-[0.16em]">
                    <a
                      href={loc.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-green hover:text-brand-bark transition-colors"
                    >
                      Directions
                    </a>
                    <a
                      href={loc.phoneHref}
                      className="text-brand-bark/70 hover:text-brand-green transition-colors"
                    >
                      {loc.phone}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-brand-bark/60">
              Open Mon – Sat · 7 AM – 7 PM
            </p>
          </div>
        </div>
      )}

    </nav>
  );
}
