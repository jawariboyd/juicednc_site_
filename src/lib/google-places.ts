/**
 * Google Places API helpers — server-only.
 * Fetches Place Details (rating, review count, up to 5 reviews) per location.
 * Uses Next.js fetch-level ISR so each Place ID is refreshed once per day.
 */
import "server-only";

export interface GoogleReview {
  authorName: string;
  profilePhotoUrl: string;
  rating: number;
  relativeTime: string;
  text: string;
  time: number; // unix seconds
}

export interface PlaceDetails {
  placeId: string;
  name: string | null;
  rating: number | null;
  userRatingsTotal: number | null;
  reviews: GoogleReview[];
  url: string | null;
}

/**
 * Uses the *new* Places API (places.googleapis.com/v1) — the legacy
 * maps.googleapis.com/maps/api/place endpoints are being deprecated and
 * Google will not activate them on new projects. Make sure "Places API (New)"
 * is enabled in your Google Cloud Console (not the legacy "Places API").
 */
const ENDPOINT_BASE = "https://places.googleapis.com/v1/places";
/** Field mask — only ask for what we render to keep response small. */
const FIELD_MASK =
  "id,displayName,rating,userRatingCount,googleMapsUri,reviews";
/** How long Next.js caches the fetch before hitting Google again (seconds). */
const REVALIDATE_SECONDS = 60 * 60 * 24; // 24 hours

interface RawReviewNew {
  rating?: number;
  relativePublishTimeDescription?: string;
  publishTime?: string; // ISO timestamp
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: {
    displayName?: string;
    photoUri?: string;
  };
}

interface RawPlaceResponseNew {
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: RawReviewNew[];
  // Error responses come through with this shape:
  error?: { code?: number; message?: string; status?: string };
}

/**
 * Fetches a single place's details + reviews via the Places API (New).
 * Returns null on any failure so callers can gracefully degrade.
 */
export async function fetchPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey || !placeId) return null;

  const url = `${ENDPOINT_BASE}/${encodeURIComponent(placeId)}?languageCode=en`;

  try {
    const res = await fetch(url, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      next: { revalidate: REVALIDATE_SECONDS },
    });

    const data = (await res.json()) as RawPlaceResponseNew;

    if (!res.ok || data.error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[google-places] ${placeId} → ${res.status} ${
            data.error?.status ?? ""
          }${data.error?.message ? ": " + data.error.message : ""}`,
        );
      }
      return null;
    }

    return {
      placeId,
      name: data.displayName?.text ?? null,
      rating: typeof data.rating === "number" ? data.rating : null,
      userRatingsTotal:
        typeof data.userRatingCount === "number" ? data.userRatingCount : null,
      reviews: (data.reviews ?? []).map((rv) => ({
        authorName: rv.authorAttribution?.displayName ?? "Anonymous",
        profilePhotoUrl: rv.authorAttribution?.photoUri ?? "",
        rating: typeof rv.rating === "number" ? rv.rating : 0,
        relativeTime: rv.relativePublishTimeDescription ?? "",
        text: rv.text?.text ?? rv.originalText?.text ?? "",
        time: rv.publishTime
          ? Math.floor(new Date(rv.publishTime).getTime() / 1000)
          : 0,
      })),
      url: data.googleMapsUri ?? null,
    };
  } catch {
    return null;
  }
}

/** Convenience: fetch several places in parallel. */
export async function fetchManyPlaceDetails(
  placeIds: string[],
): Promise<Record<string, PlaceDetails | null>> {
  const results = await Promise.all(placeIds.map((id) => fetchPlaceDetails(id)));
  const map: Record<string, PlaceDetails | null> = {};
  placeIds.forEach((id, i) => {
    map[id] = results[i];
  });
  return map;
}
