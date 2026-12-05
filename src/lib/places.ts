// Fuente de negocios: Google Places API (New) — Text Search.
// Docs: https://developers.google.com/maps/documentation/places/web-service/text-search
// Sin GOOGLE_PLACES_API_KEY se usan datos de demostración.

import { z } from "zod";
import { findUnansweredComplaint } from "./complaints";
import { demoBusinesses } from "./demo-data";
import type { BusinessInput } from "./types";

const ENDPOINT = "https://places.googleapis.com/v1/places:searchText";
const PAGE_SIZE = 20;
const MAX_PAGES = 3; // hasta 60 resultados por búsqueda
const TIMEOUT_MS = 15_000;

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.userRatingCount",
  "places.primaryTypeDisplayName",
  "places.googleMapsUri",
  "places.businessStatus",
  // Las reseñas pasan la búsqueda al SKU «Enterprise + Atmosphere» (1.000 gratis al mes;
  // cada búsqueda gasta hasta 3). Sirven para ver quién se queja de que no contestan.
  "places.reviews",
  "nextPageToken",
].join(",");

const reviewSchema = z.object({
  rating: z.number().optional(),
  text: z.object({ text: z.string() }).optional(),
  originalText: z.object({ text: z.string() }).optional(),
  relativePublishTimeDescription: z.string().optional(),
});

function reviewText(review: z.infer<typeof reviewSchema>) {
  return {
    text: (review.originalText?.text ?? review.text?.text ?? "").trim(),
    when: review.relativePublishTimeDescription ?? null,
  };
}

const placeSchema = z.object({
  id: z.string(),
  displayName: z.object({ text: z.string() }).optional(),
  formattedAddress: z.string().optional(),
  nationalPhoneNumber: z.string().optional(),
  internationalPhoneNumber: z.string().optional(),
  websiteUri: z.string().optional(),
  rating: z.number().optional(),
  userRatingCount: z.number().optional(),
  primaryTypeDisplayName: z.object({ text: z.string() }).optional(),
  googleMapsUri: z.string().optional(),
  businessStatus: z.string().optional(),
  reviews: z.array(reviewSchema).optional(),
});

const responseSchema = z.object({
  places: z.array(placeSchema).optional(),
  nextPageToken: z.string().optional(),
});

export class PlacesError extends Error {}

export function isDemoMode(): boolean {
  return !process.env.GOOGLE_PLACES_API_KEY;
}

function toBusiness(place: z.infer<typeof placeSchema>): BusinessInput {
  return {
    id: place.id,
    name: place.displayName?.text ?? "Sin nombre",
    address: place.formattedAddress ?? "",
    phoneRaw: place.internationalPhoneNumber ?? place.nationalPhoneNumber ?? null,
    website: place.websiteUri ?? null,
    rating: place.rating ?? null,
    reviewCount: place.userRatingCount ?? 0,
    category: place.primaryTypeDisplayName?.text ?? null,
    mapsUrl: place.googleMapsUri ?? null,
    source: "google",
    complaint: findUnansweredComplaint((place.reviews ?? []).map(reviewText)),
  };
}

async function fetchPage(apiKey: string, query: string, pageToken?: string) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: "es",
      regionCode: "CO",
      pageSize: PAGE_SIZE,
      ...(pageToken ? { pageToken } : {}),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("Google Places error", response.status, detail.slice(0, 500));
    throw new PlacesError(
      response.status === 403
        ? "Google rechazó la API key. Verifica que Places API (New) esté habilitada."
        : `Google Places respondió con error ${response.status}.`,
    );
  }

  const parsed = responseSchema.safeParse(await response.json());
  if (!parsed.success) throw new PlacesError("Respuesta inesperada de Google Places.");
  return parsed.data;
}

export async function searchBusinesses(term: string, city: string): Promise<BusinessInput[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return demoBusinesses(term, city);

  const query = `${term} en ${city}, Colombia`;
  const results: BusinessInput[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await fetchPage(apiKey, query, pageToken);
    const open = (data.places ?? []).filter((p) => p.businessStatus !== "CLOSED_PERMANENTLY");
    results.push(...open.map(toBusiness));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  return results;
}
