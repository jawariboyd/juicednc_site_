/**
 * Homepage — Juiced! storefront.
 *
 * Composes the editorial home sections in order:
 *   Hero → EventsStrip → FeaturedProducts → HerbLibraryTeaser → VisitBlock
 *
 * Server component. Fetches featured products and a handful of herbs for the
 * library teaser via the server Apollo client. ISR revalidates every 60s.
 */
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCTS } from "@/lib/queries/products";
import { GET_HERBS } from "@/lib/queries/herbs";
import type { ProductsQueryResult } from "@/types/product";
import type { HerbsQueryResult } from "@/types/herb";
import { LOCATIONS } from "@/lib/locations";
import { fetchManyPlaceDetails } from "@/lib/google-places";

import Hero from "@/components/home/Hero";
import CollectionsRow from "@/components/home/CollectionsRow";
import BestSellers from "@/components/home/BestSellers";
import EventsStrip from "@/components/home/EventsStrip";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import HerbLibraryTeaser from "@/components/home/HerbLibraryTeaser";
import InstagramFeed from "@/components/home/InstagramFeed";
import VisitBlock from "@/components/home/VisitBlock";
import GoogleReviewsSection from "@/components/home/GoogleReviewsSection";

export const revalidate = 60;

export default async function HomePage() {
  let products: ProductsQueryResult["products"]["nodes"] = [];
  let herbs: HerbsQueryResult["herbs"]["nodes"] = [];
  let connectionError: string | null = null;

  const placeIds = LOCATIONS.map((l) => l.placeId);

  const [wpResult, places] = await Promise.all([
    (async () => {
      try {
        const [productsRes, herbsRes] = await Promise.all([
          getClient().query<ProductsQueryResult>({
            query: GET_PRODUCTS,
            variables: { first: 8 },
          }),
          getClient().query<HerbsQueryResult>({
            query: GET_HERBS,
            variables: { first: 3 },
          }),
        ]);
        return {
          products: productsRes.data?.products?.nodes ?? [],
          herbs: herbsRes.data?.herbs?.nodes ?? [],
          error: null as string | null,
        };
      } catch (e) {
        return {
          products: [],
          herbs: [],
          error: e instanceof Error ? e.message : "Unknown error",
        };
      }
    })(),
    fetchManyPlaceDetails(placeIds),
  ]);

  products = wpResult.products;
  herbs = wpResult.herbs;
  connectionError = wpResult.error;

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
      <CollectionsRow />
      <BestSellers products={products} connectionError={connectionError} />
      <EventsStrip />
      <FeaturedProducts products={products} connectionError={connectionError} />
      {/* <HerbLibraryTeaser herbs={herbs} /> */}
      <InstagramFeed />
      <VisitBlock ratings={locationRatings} />
      <GoogleReviewsSection places={places} />
    </>
  );
}
