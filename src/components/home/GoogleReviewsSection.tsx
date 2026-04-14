/**
 * GoogleReviewsSection — "See what people are saying" homepage block.
 * Server component. Takes pre-fetched Google Places results for both
 * locations, merges the reviews, sorts by most recent, and renders them.
 * Silently renders nothing if no reviews came back (missing API key,
 * API error, or brand-new listings with zero reviews).
 */
import type { PlaceDetails } from "@/lib/google-places";
import { LOCATIONS } from "@/lib/locations";
import StarRating from "@/components/ui/StarRating";

interface GoogleReviewsSectionProps {
  places: Record<string, PlaceDetails | null>;
}

/** Review row + which location it came from, for the badge in the UI. */
interface MergedReview {
  locationLabel: string;
  authorName: string;
  profilePhotoUrl: string;
  rating: number;
  relativeTime: string;
  text: string;
  time: number;
}

export default function GoogleReviewsSection({ places }: GoogleReviewsSectionProps) {
  const merged: MergedReview[] = [];
  for (const loc of LOCATIONS) {
    const details = places[loc.placeId];
    if (!details) continue;
    for (const r of details.reviews) {
      merged.push({
        locationLabel: loc.label,
        authorName: r.authorName,
        profilePhotoUrl: r.profilePhotoUrl,
        rating: r.rating,
        relativeTime: r.relativeTime,
        text: r.text,
        time: r.time,
      });
    }
  }

  // Only show 4-star and up — keeps the homepage section celebratory.
  // Aggregate rating below still reflects all reviews.
  const positive = merged.filter((r) => r.rating >= 4);
  if (positive.length === 0) return null;

  // Most recent first, cap at 6 so the section doesn't dominate the page.
  positive.sort((a, b) => b.time - a.time);
  const reviews = positive.slice(0, 6);

  const aggregate = aggregateRating(places);

  return (
    <section className="bg-brand-cream text-brand-bark py-20 md:py-28">
      <div className="container mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="eyebrow text-brand-green mb-3">Loved locally</p>
          <h2 className="font-display text-3xl md:text-5xl leading-[1.05]">
            See what people are saying.
          </h2>
          {aggregate && (
            <div className="mt-6 inline-flex items-center gap-3 text-sm text-brand-bark/75">
              <span className="font-semibold text-brand-bark text-base tabular-nums">
                {aggregate.average.toFixed(1)}
              </span>
              <StarRating rating={aggregate.average} size={16} />
              <span>
                Based on {aggregate.total} Google review
                {aggregate.total === 1 ? "" : "s"} across both shops
              </span>
            </div>
          )}
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {reviews.map((r) => (
            <li
              key={`${r.authorName}-${r.time}`}
              className="flex flex-col bg-white rounded-sm p-6 shadow-sm border border-brand-bark/10"
            >
              <div className="flex items-center gap-3">
                {/* Google profile pics are served from a Google CDN; use a plain img
                    tag instead of next/image to avoid remotePatterns config churn. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.profilePhotoUrl}
                  alt=""
                  width={40}
                  height={40}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full bg-brand-cream object-cover"
                />
                <div className="min-w-0">
                  <p className="font-medium text-sm text-brand-bark truncate">
                    {r.authorName}
                  </p>
                  <p className="text-[11px] uppercase tracking-wide text-brand-bark/55">
                    {r.locationLabel} · {r.relativeTime}
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <StarRating rating={r.rating} size={14} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-brand-ink/80 line-clamp-6 whitespace-pre-line">
                {r.text}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center text-xs text-brand-bark/55">
          Reviews pulled from Google · refreshed daily
        </p>
      </div>
    </section>
  );
}

function aggregateRating(
  places: Record<string, PlaceDetails | null>,
): { average: number; total: number } | null {
  let totalSum = 0;
  let totalCount = 0;
  for (const details of Object.values(places)) {
    if (!details || details.rating == null || details.userRatingsTotal == null) continue;
    totalSum += details.rating * details.userRatingsTotal;
    totalCount += details.userRatingsTotal;
  }
  if (totalCount === 0) return null;
  return { average: totalSum / totalCount, total: totalCount };
}
