/**
 * Nav — primary site navigation.
 *
 * Desktop: inline links with an animated underline on the active route.
 * Mobile: hamburger opens a full-width drawer with staggered reveal.
 */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { href: "/herbs", label: "Library" },
  { href: "/events", label: "Events" },
  { href: "/visit", label: "Visit" },
];

export default function Nav() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav aria-label="Main navigation" className="flex-1 md:flex md:justify-center">
      {/* Desktop */}
      <ul className="hidden md:flex items-center justify-center gap-7 lg:gap-9">
        {NAV_LINKS.map(({ href, label }) => {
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
            {NAV_LINKS.map(({ href, label }, i) => {
              const active = isActive(href);
              return (
                <li
                  key={href}
                  className="opacity-0 translate-y-2 animate-[juiced-rise_420ms_ease-out_forwards]"
                  style={{ animationDelay: `${80 + i * 60}ms` }}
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
          <div className="px-6 mt-8">
            <p className="eyebrow mb-2">Visit us</p>
            <p className="text-brand-bark/80 text-sm leading-relaxed">
              Raleigh, NC<br />Open today 7AM – 7PM
            </p>
          </div>
        </div>
      )}

    </nav>
  );
}
