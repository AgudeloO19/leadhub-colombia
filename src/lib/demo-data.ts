// Negocios ficticios para probar la plataforma sin API key.
// Los nombres y teléfonos son inventados: no corresponden a negocios reales.

import type { BusinessInput } from "./types";

const PREFIXES = ["Central", "Del Parque", "La 70", "El Poblado", "Laureles", "Norte", "Express", "Premium"];
const PHONES = ["300 000 0101", "301 000 0202", "604 000 0303", null, "310 000 0404", "320 000 0505", "601 000 0606", "315 000 0707"];
const WEBSITES = [null, "http://ejemplo-demo.invalid", null, "https://demo-negocio.invalid", null, null, "https://otro-demo.invalid", null];
const REVIEWS = [312, 48, 7, 129, 22, 560, 3, 85];
const RATINGS = [4.7, 3.8, 4.9, 4.2, 3.6, 4.5, null, 4.0];

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function demoBusinesses(term: string, city: string): BusinessInput[] {
  const slug = term.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return PREFIXES.map((prefix, i) => ({
    id: `demo-${slug}-${city.toLowerCase()}-${i}`,
    name: `${capitalize(term)} ${prefix} (demo)`,
    address: `Calle ${10 + i * 7} # ${30 + i}-${12 + i}, ${city}`,
    phoneRaw: PHONES[i],
    website: WEBSITES[i],
    rating: RATINGS[i],
    reviewCount: REVIEWS[i],
    category: capitalize(term),
    mapsUrl: null,
    source: "demo" as const,
  }));
}
