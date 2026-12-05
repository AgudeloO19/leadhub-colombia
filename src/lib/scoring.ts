// Puntaje de oportunidad (0–100): qué tan probable es que este negocio
// necesite y compre una automatización, y qué tan fácil es contactarlo.

import type { UnansweredComplaint } from "./complaints";
import type { Niche } from "./niches";
import type { NormalizedPhone } from "./phone";
import type { BusinessInput, SiteAudit } from "./types";

export interface ScoreResult {
  readonly score: number;
  readonly reasons: readonly string[];
}

interface Signal {
  readonly points: number;
  readonly reason: string;
}

const MAX_SCORE = 100;
const OUTDATED_SITE_YEARS = 3;

function contactSignal(phone: NormalizedPhone | null): Signal {
  if (phone?.kind === "mobile") return { points: 20, reason: "Tiene celular: se le puede escribir por WhatsApp" };
  if (phone) return { points: 8, reason: "Solo tiene teléfono fijo: hay que llamar" };
  return { points: 0, reason: "Sin teléfono público" };
}

function demandSignal(reviewCount: number): Signal {
  if (reviewCount >= 200) return { points: 20, reason: `${reviewCount} reseñas: mucho volumen de clientes` };
  if (reviewCount >= 50) return { points: 14, reason: `${reviewCount} reseñas: volumen alto de clientes` };
  if (reviewCount >= 15) return { points: 8, reason: `${reviewCount} reseñas: negocio activo` };
  return { points: 3, reason: "Pocas reseñas: negocio pequeño o nuevo" };
}

function websiteSignals(website: string | null, audit: SiteAudit | null, now: Date): readonly Signal[] {
  if (!website) return [{ points: 25, reason: "No tiene sitio web" }];
  if (!audit) return [{ points: 5, reason: "Tiene sitio web (sin revisar)" }];
  if (!audit.reachable) return [{ points: 20, reason: "Su sitio web no carga" }];

  const signals: Signal[] = [];
  if (!audit.https) signals.push({ points: 6, reason: "Sitio sin HTTPS (aparece como «no seguro»)" });
  if (!audit.mobileFriendly) signals.push({ points: 8, reason: "Sitio no adaptado a celular" });
  if (!audit.hasWhatsappWidget) signals.push({ points: 5, reason: "Sitio sin botón de WhatsApp" });
  if (!audit.hasOnlineBooking) signals.push({ points: 6, reason: "No permite reservar ni pedir en línea" });
  if (audit.copyrightYear && now.getFullYear() - audit.copyrightYear >= OUTDATED_SITE_YEARS) {
    signals.push({ points: 5, reason: `Sitio desactualizado (© ${audit.copyrightYear})` });
  }
  return signals;
}

function reputationSignal(rating: number | null, reviewCount: number): Signal | null {
  if (rating !== null && rating < 4 && reviewCount >= 15) {
    return { points: 5, reason: `Calificación ${rating.toFixed(1)}: posibles quejas de atención` };
  }
  return null;
}

const COMPLAINT_POINTS = 15;

// Va de segunda en los motivos porque es la razón más concreta para escribirles.
function complaintSignal(complaint: UnansweredComplaint | null): Signal | null {
  if (!complaint) return null;
  const who = complaint.count === 1 ? "Una reseña dice" : `${complaint.count} reseñas dicen`;
  const when = complaint.when ? ` (${complaint.when.toLowerCase()})` : "";
  return { points: COMPLAINT_POINTS, reason: `${who} que no contestan: «${complaint.quote}»${when}` };
}

export function scoreBusiness(
  business: BusinessInput,
  phone: NormalizedPhone | null,
  niche: Niche,
  audit: SiteAudit | null,
  now: Date = new Date(),
): ScoreResult {
  const complaint = complaintSignal(business.complaint ?? null);
  const reputation = reputationSignal(business.rating, business.reviewCount);
  const signals: readonly Signal[] = [
    { points: niche.automationFit, reason: `Rubro con alta necesidad de automatización (${niche.label})` },
    ...(complaint ? [complaint] : []),
    contactSignal(phone),
    demandSignal(business.reviewCount),
    ...websiteSignals(business.website, audit, now),
    ...(reputation ? [reputation] : []),
  ];

  const total = signals.reduce((sum, signal) => sum + signal.points, 0);
  return {
    score: Math.min(MAX_SCORE, total),
    reasons: signals.filter((signal) => signal.points > 0).map((signal) => signal.reason),
  };
}
