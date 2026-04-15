/**
 * LocationSection — dedicated per-store layout used on the /visit page.
 *
 * Header: lead storefront photo (left) + label, address, Google rating, blurb,
 * weekly hours, and Directions/Phone CTAs (right).
 * Below the header: an interior gallery grid (rendered only when present).
 *
 * Server component: no hooks, no live "Open now" indicator (the full hours
 * table is right there). For a live status pill, see VisitBlock.
 */
import Image from "next/image";
import Link from "next/link";
import type { Location } from "@/lib/locations";
import StarRating from "@/components/ui/StarRating";
import DeliveryLinks from "./DeliveryLinks";

interface Rating {
  rating: number | null;
  userRatingsTotal: number | null;
}

interface LocationSectionProps {
  location: Location;
  rating?: Rating | null;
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

export default function LocationSection({ location, rating }: LocationSectionProps) {
  return (
    <section
      id={location.slug}
      className="scroll-mt-32 border-b rule pb-16 md:pb-24 last:border-b-0"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
        {/* Lead photo */}
        <div className="relative aspect-[4/3] bg-brand-bark/10 rounded-sm overflow-hidden">
          <Image
            src={location.image}
            alt={location.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>

        {/* Header info */}
        <div className="flex flex-col">
          <p className="eyebrow text-brand-green mb-2">{location.label}</p>
          <h2 className="font-display text-3xl md:text-4xl text-brand-bark leading-tight">
            {location.address}
          </h2>
          <p className="text-brand-bark/70 text-sm mt-1">{location.cityStateZip}</p>

          {rating && typeof rating.rating === "number" && (
            <a
              href={`https://search.google.com/local/reviews?placeid=${location.placeId}`}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 mt-4 text-sm text-brand-bark hover:text-brand-green transition-colors"
              aria-label={`${rating.rating.toFixed(1)} out of 5 on Google, based on ${
                rating.userRatingsTotal ?? 0
              } reviews`}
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

          <p className="mt-4 text-brand-bark/85 leading-relaxed">{location.blurb}</p>

          {/* Hours */}
          <div className="mt-6 border-t rule pt-4">
            <p className="eyebrow text-brand-green mb-3">Hours</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
              {HOURS.map((h) => {
                const closed = h.time === "Closed";
                return (
                  <div key={h.day} className="contents">
                    <dt className="text-brand-bark/70">{h.day}</dt>
                    <dd
                      className={
                        closed
                          ? "text-brand-bark/50 italic"
                          : "text-brand-bark"
                      }
                    >
                      {h.time}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap gap-2">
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
          </div>

          {(location.doorDashUrl || location.uberEatsUrl) && (
            <div className="mt-4">
              <DeliveryLinks
                doorDashUrl={location.doorDashUrl}
                uberEatsUrl={location.uberEatsUrl}
                locationName={location.label}
              />
            </div>
          )}
        </div>
      </div>

      {/* Interior gallery */}
      {location.gallery && location.gallery.length > 0 && (
        <div className="mt-10 md:mt-14">
          <p className="eyebrow text-brand-bark/60 mb-4">
            Inside the {location.label} shop
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {location.gallery.map((photo) => (
              <div
                key={photo.src}
                className="group relative aspect-[4/3] bg-brand-bark/10 rounded-sm overflow-hidden"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
