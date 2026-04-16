/**
 * Homepage — Juiced! informational site.
 *
 * Composes the editorial home sections in order:
 *   Hero → EventsStrip → HerbLibraryTeaser → InstagramFeed → VisitBlock → GoogleReviews
 */
import { getClient } from "@/lib/apollo/client";
import { GET_HERBS } from "@/lib/queries/herbs";
import type { HerbsQueryResult } from "@/types/herb";
import { LOCATIONS } from "@/lib/locations";
import { fetchManyPlaceDetails } from "@/lib/google-places";

import Hero from "@/components/home/Hero";
import EventsStrip from "@/components/home/EventsStrip";
import HerbLibraryTeaser from "@/components/home/HerbLibraryTeaser";
import InstagramFeed from "@/components/home/InstagramFeed";
import VisitBlock from "@/components/home/VisitBlock";
import GoogleReviewsSection from "@/components/home/GoogleReviewsSection";

export const revalidate = 60;

export default async function HomePage() {
  let herbs: HerbsQueryResult["herbs"]["nodes"] = [];

  const placeIds = LOCATIONS.map((l) => l.placeId);

  const [herbsResult, places] = await Promise.all([
    (async () => {
      try {
        const res = await getClient().query<HerbsQueryResult>({
          query: GET_HERBS,
          variables: { first: 3 },
        });
        return res.data?.herbs?.nodes ?? [];
      } catch {
        return [];
      }
    })(),
    fetchManyPlaceDetails(placeIds),
  ]);

  herbs = herbsResult;

  const locationRatings = Object.fromEntries(
    Object.entries(places).map(([id, details]) => [
      id,
      details
        ? { rating: details.rating, userRatingsTotal: details.userRatingsTotal }
        : null,
    ]),
  );

  return (
    <>
      <Hero />
      <EventsStrip />
      {/* <HerbLibraryTeaser herbs={herbs} /> */}
      <InstagramFeed />
      <VisitBlock ratings={locationRatings} />
      <GoogleReviewsSection places={places} />
    </>
  );
}
