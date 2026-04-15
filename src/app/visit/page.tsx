/**
 * /visit — dedicated page with one full section per Juiced! location.
 * Server component. Pulls Google ratings via the existing helper used by the
 * homepage. ISR revalidates hourly so rating changes propagate without rebuild.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { LOCATIONS } from "@/lib/locations";
import { fetchManyPlaceDetails } from "@/lib/google-places";
import LocationSection from "@/components/visit/LocationSection";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Visit Us",
  description:
    "Two Juiced! Juice Bar locations in Raleigh — Rock Quarry Road and Hill Street. Hours, photos, directions.",
};

export default async function VisitPage() {
  const ratings = await fetchManyPlaceDetails(LOCATIONS.map((l) => l.placeId));

  return (
    <main className="container mx-auto px-6 py-12 md:py-20">
      {/* Page header */}
      <header className="max-w-2xl mb-12 md:mb-16">
        <p className="eyebrow text-brand-green mb-3 flex items-center gap-3">
          <span className="inline-block w-6 h-px bg-brand-bark/60" />
          Two Raleigh locations
        </p>
        <h1 className="font-display text-4xl md:text-5xl text-brand-bark leading-[1.05]">
          Come say hello.
        </h1>
        <p className="mt-5 text-brand-bark/80 leading-relaxed">
          Juiced! has two storefronts in Raleigh — both pour the same juices,
          stock the same herbs, and welcome the same regulars. Each spot has its
          own feel; come check them out.
        </p>
      </header>

      {/* Per-location sections */}
      <div className="space-y-16 md:space-y-20">
        {LOCATIONS.map((loc) => (
          <LocationSection
            key={loc.slug}
            location={loc}
            rating={ratings[loc.placeId] ?? null}
          />
        ))}
      </div>

      {/* Bottom CTA strip */}
      <div className="mt-16 md:mt-24 border-t rule pt-10 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <p className="text-brand-bark/80">
          While you&rsquo;re here — explore the herb library or check what&rsquo;s happening this week.
        </p>
        <div className="flex gap-3">
          <Link
            href="/herbs"
            className="inline-flex items-center gap-2 bg-brand-bark text-brand-cream hover:bg-brand-green transition-colors px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em]"
          >
            Herb Library
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 border border-brand-bark/30 hover:border-brand-green hover:text-brand-green transition-colors px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em]"
          >
            Events
          </Link>
        </div>
      </div>
    </main>
  );
}
