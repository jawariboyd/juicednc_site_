/**
 * VisitBlock — closing homepage section with both Juiced! Juice Bar
 * locations. Each card uses a storefront photo as the background with a
 * dark gradient overlay so the white text stays legible.
 */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LOCATIONS, type Location } from "@/lib/locations";
import StarRating from "@/components/ui/StarRating";
import DeliveryLinks from "@/components/visit/DeliveryLinks";

/**
 * Keyed by Place ID. Each entry is the cached Google Places rating summary
 * (or null if Google didn't answer). Passed in from the server component.
 */
export interface LocationRatings {
  [placeId: string]: { rating: number | null; userRatingsTotal: number | null } | null;
}

/**
 * Returns the current open/closed status based on the shared weekly schedule
 * (Mon–Sat 7am–7pm, Sun closed). Computed from the browser's local clock.
 */
function getOpenStatus(now: Date): { isOpen: boolean; label: string } {
  const day = now.getDay(); // 0 Sun … 6 Sat
  const hour = now.getHours();
  const minute = now.getMinutes();
  const minutes = hour * 60 + minute;

  const OPEN = 7 * 60;   // 7:00
  const CLOSE = 19 * 60; // 19:00

  if (day === 0) return { isOpen: false, label: "Closed today" };

  if (minutes < OPEN) return { isOpen: false, label: "Opens at 7 AM" };
  if (minutes >= CLOSE) {
    const isSatEvening = day === 6;
    return {
      isOpen: false,
      label: isSatEvening ? "Closed · Opens Mon 7 AM" : "Closed · Opens 7 AM",
    };
  }
  return { isOpen: true, label: "Open now · until 7 PM" };
}

const HOURS: Array<{ day: string; time: string }> = [
  { day: "Mon", time: "7 AM – 7 PM" },
  { day: "Tue", time: "7 AM – 7 PM" },
  { day: "Wed", time: "7 AM – 7 PM" },
  { day: "Thu", time: "7 AM – 7 PM" },
  { day: "Fri", time: "7 AM – 7 PM" },
  { day: "Sat", time: "7 AM – 7 PM" },
  { day: "Sun", time: "Closed" },
];

export default function VisitBlock({ ratings = {} }: { ratings?: LocationRatings }) {
  return (
    <section className="relative bg-brand-bark text-brand-cream">
      {/* Decorative top edge */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-4 bg-[linear-gradient(to_right,transparent_0,transparent_8px,var(--color-brand-cream)_8px,var(--color-brand-cream)_10px,transparent_10px,transparent_24px)] bg-[length:24px_16px]"
      />

      <div className="container mx-auto px-6 pt-16 md:pt-20 pb-8 md:pb-10 text-center">
        <p className="eyebrow text-brand-gold mb-4">Come say hello</p>
        <h2 className="font-display text-3xl md:text-5xl leading-[1.02] text-brand-cream">
          Check out our Raleigh locations.
        </h2>
      </div>

      <div className="container mx-auto px-4 sm:px-6 pb-16 md:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 max-w-5xl mx-auto">
          {LOCATIONS.map((loc) => (
            <LocationCard
              key={loc.label}
              location={loc}
              rating={ratings[loc.placeId] ?? null}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function LocationCard({
  location,
  rating,
}: {
  location: Location;
  rating: LocationRatings[string];
}) {
  const [hoursOpen, setHoursOpen] = useState(false);
  const [status, setStatus] = useState<{ isOpen: boolean; label: string } | null>(null);
  const [todayAbbrev, setTodayAbbrev] = useState<string | null>(null);

  useEffect(() => {
    const DAY_ABBREVS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const tick = () => {
      const now = new Date();
      setStatus(getOpenStatus(now));
      setTodayAbbrev(DAY_ABBREVS[now.getDay()]);
    };
    tick();
    const id = setInterval(tick, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <article className="relative flex flex-col bg-brand-cream text-brand-bark shadow-xl rounded-sm overflow-hidden">
      <div className="relative w-full aspect-[16/9] sm:aspect-[5/3] bg-brand-bark/10">
        <Image
          src={location.image}
          alt={location.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 600px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6 md:p-7">
        <p className="eyebrow text-brand-green mb-1.5">{location.label}</p>
        <h3 className="font-display text-lg sm:text-xl md:text-2xl leading-tight">
          {location.address}
        </h3>
        <p className="text-brand-bark/70 text-xs mt-1">{location.cityStateZip}</p>

        {rating && typeof rating.rating === "number" && (
          <a
            href={`https://search.google.com/local/reviews?placeid=${location.placeId}`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 mt-3 text-sm text-brand-bark hover:text-brand-green transition-colors"
            aria-label={`${rating.rating.toFixed(1)} out of 5 on Google, based on ${rating.userRatingsTotal ?? 0} reviews`}
          >
            <span className="font-semibold tabular-nums">
              {rating.rating.toFixed(1)}
            </span>
            <StarRating rating={rating.rating} size={14} />
            <span className="text-xs text-brand-bark/60">
              ({rating.userRatingsTotal ?? 0} Google review
              {rating.userRatingsTotal === 1 ? "" : "s"})
            </span>
          </a>
        )}

        <p className="mt-3 text-sm text-brand-bark/80 leading-relaxed">
          {location.blurb}
        </p>

      <div className="mt-4 border-t rule">
        <button
          type="button"
          onClick={() => setHoursOpen((v) => !v)}
          aria-expanded={hoursOpen}
          className="w-full flex items-center justify-between gap-3 py-3 text-left"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="eyebrow text-brand-green shrink-0">Hours</span>
            {status && (
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide truncate ${
                  status.isOpen ? "text-brand-green" : "text-brand-bark/55"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                    status.isOpen
                      ? "bg-brand-green animate-pulse"
                      : "bg-brand-bark/40"
                  }`}
                />
                {status.label}
              </span>
            )}
          </span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className={`text-brand-bark/70 transition-transform duration-300 ${
              hoursOpen ? "rotate-180" : "rotate-0"
            }`}
          >
            <path
              d="M3 5l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            hoursOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm pb-3">
              {HOURS.map((h) => {
                const isToday = h.day === todayAbbrev;
                const closed = h.time === "Closed";
                return (
                  <div key={h.day} className="contents">
                    <dt
                      className={
                        isToday
                          ? "font-semibold text-brand-bark"
                          : "text-brand-bark/70"
                      }
                    >
                      {h.day}
                      {isToday && (
                        <span className="sr-only"> (today)</span>
                      )}
                    </dt>
                    <dd
                      className={[
                        isToday ? "font-semibold" : "",
                        closed
                          ? isToday
                            ? "text-brand-bark/70 italic"
                            : "text-brand-bark/50 italic"
                          : "text-brand-bark",
                      ].join(" ")}
                    >
                      {h.time}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>

      {(location.doorDashUrl || location.uberEatsUrl) && (
        <div className="mt-4">
          <DeliveryLinks
            variant="card"
            doorDashUrl={location.doorDashUrl}
            uberEatsUrl={location.uberEatsUrl}
            locationName={location.label}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={location.mapsUrl}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 bg-brand-bark text-brand-cream hover:bg-brand-green transition-colors px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em]"
        >
          Directions
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="w-3.5 h-3.5"
            aria-hidden="true"
          >
            <path
              d="M6 2h8v8M14 2 4 12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
        <Link
          href={location.phoneHref}
          className="inline-flex items-center gap-2 border border-brand-bark/30 hover:border-brand-green hover:text-brand-green transition-colors px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em]"
        >
          {location.phone}
        </Link>
        <Link
          href={`/visit#${location.slug}`}
          className="inline-flex items-center gap-2 text-brand-bark hover:text-brand-green transition-colors px-2 py-2.5 text-xs font-medium uppercase tracking-[0.14em] underline decoration-brand-bark/30 hover:decoration-brand-green underline-offset-4"
        >
          See more
        </Link>
        </div>
      </div>
    </article>
  );
}
