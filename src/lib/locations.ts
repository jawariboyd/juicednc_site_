/**
 * Shared location data for the two Juiced! storefronts. Imported by both
 * the homepage (server component, fetches Google reviews) and VisitBlock
 * (client component, displays the cards). Keep Place IDs accurate — they
 * key the Google Places API calls for ratings and reviews.
 */
export interface Location {
  label: string;
  address: string;
  cityStateZip: string;
  phone: string;
  phoneHref: string;
  mapsUrl: string;
  blurb: string;
  image: string;
  imageAlt: string;
  /** Google Maps Place ID — used for fetching reviews/ratings. */
  placeId: string;
}

export const LOCATIONS: Location[] = [
  {
    label: "Rock Quarry Road",
    address: "3301 Rock Quarry Rd",
    cityStateZip: "Raleigh, NC 27610",
    phone: "(919) 892-0327",
    phoneHref: "tel:+19198920327",
    mapsUrl: "https://maps.google.com/?q=3301+Rock+Quarry+Rd+Raleigh+NC+27610",
    blurb:
      "Laid-back spot dishing up juices and smoothies as well as herbs and teas.",
    image: "/locations/rock_quarry.jpeg",
    imageAlt: "Storefront — Rock Quarry Road location",
    placeId: "ChIJqz-S5g9frIkR7BBvS1h_DvE",
  },
  {
    label: "Hill Street",
    address: "434 Hill St",
    cityStateZip: "Raleigh, NC 27610",
    phone: "(919) 292-5890",
    phoneHref: "tel:+19192925890",
    mapsUrl: "https://maps.google.com/?q=434+Hill+St+Raleigh+NC+27610",
    blurb:
      "Small store whipping up smoothies, juices, vegan eats and herbal remedies.",
    image: "/locations/hill_st.png",
    imageAlt: "Storefront — Hill Street location",
    placeId: "ChIJB2o8cbNfrIkR86nWswGqshk",
  },
];
