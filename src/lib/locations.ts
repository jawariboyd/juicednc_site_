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
  /** Lead/storefront photo. Used by VisitBlock and the /visit page header. */
  image: string;
  imageAlt: string;
  /** Optional URL-safe slug for in-page anchors (e.g. /visit#rock-quarry-road). */
  slug: string;
  /** Optional interior/extra photos shown on the dedicated /visit section. */
  gallery?: Array<{ src: string; alt: string }>;
  /** Google Maps Place ID — used for fetching reviews/ratings. */
  placeId: string;
}

export const LOCATIONS: Location[] = [
  {
    label: "Rock Quarry Road",
    slug: "rock-quarry-road",
    address: "3301 Rock Quarry Rd",
    cityStateZip: "Raleigh, NC 27610",
    phone: "(919) 892-0327",
    phoneHref: "tel:+19198920327",
    mapsUrl: "https://maps.google.com/?q=3301+Rock+Quarry+Rd+Raleigh+NC+27610",
    blurb:
      "Laid-back spot dishing up juices and smoothies as well as herbs and teas.",
    image: "/locations/rock_storefront.png",
    imageAlt: "Storefront — Rock Quarry Road location",
    gallery: [
      
      { src: "/locations/rock_register.png", alt: "Counter and register area at Rock Quarry Road" },
      { src: "/locations/rock_register_herbs.png", alt: "Bulk herbs displayed near the register" },
      { src: "/locations/rock_painting.png", alt: "Wall mural inside the Rock Quarry Road shop" },
    ],
    placeId: "ChIJqz-S5g9frIkR7BBvS1h_DvE",
  },
  {
    label: "Hill Street",
    slug: "hill-street",
    address: "434 Hill St",
    cityStateZip: "Raleigh, NC 27610",
    phone: "(919) 292-5890",
    phoneHref: "tel:+19192925890",
    mapsUrl: "https://maps.google.com/?q=434+Hill+St+Raleigh+NC+27610",
    blurb:
      "Small store whipping up smoothies, juices, vegan eats and herbal remedies.",
    image: "/locations/hill_st.png",
    imageAlt: "Storefront — Hill Street location",
    gallery: [
      
      { src: "/locations/hill_st1.jpeg", alt: "Counter and register area at Hill Street" },
      { src: "/locations/hill_st2.jpeg", alt: "Interior view of the Hill Street location" },
      { src: "/locations/hill_st3.jpeg", alt: "Display of fresh ingredients at Hill Street" },
    ],
    placeId: "ChIJB2o8cbNfrIkR86nWswGqshk",
  },
];
