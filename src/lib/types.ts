import type { UnansweredComplaint } from "./complaints";
import type { NormalizedPhone } from "./phone";

export const LEAD_STATUSES = [
  "nuevo",
  "contactado",
  "respondio",
  "propuesta",
  "ganado",
  "perdido",
  "no_contactar",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABELS: Record<LeadStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  respondio: "Respondió",
  propuesta: "Propuesta enviada",
  ganado: "Ganado",
  perdido: "Perdido",
  no_contactar: "No contactar",
};

/** Señales que se obtienen revisando el sitio web del negocio. */
export interface SiteAudit {
  readonly reachable: boolean;
  readonly https: boolean;
  readonly mobileFriendly: boolean;
  readonly hasWhatsappWidget: boolean;
  readonly hasOnlineBooking: boolean;
  readonly copyrightYear: number | null;
  readonly checkedAt: string;
}

/** Datos crudos de un negocio, tal como llegan de la fuente. */
export interface BusinessInput {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly phoneRaw: string | null;
  readonly website: string | null;
  readonly rating: number | null;
  readonly reviewCount: number;
  readonly category: string | null;
  readonly mapsUrl: string | null;
  readonly source: "google" | "demo";
  /** Reseña que dice que no contestan (solo en búsquedas con Google). */
  readonly complaint?: UnansweredComplaint | null;
}

export interface Proposal {
  readonly summary: string;
  readonly diagnosis: readonly string[];
  readonly solutions: readonly {
    readonly title: string;
    readonly description: string;
    readonly price: string;
    readonly timeline: string;
  }[];
  readonly nextStep: string;
  readonly generatedBy: "claude" | "plantilla";
  readonly generatedAt: string;
}

export interface Lead extends BusinessInput {
  readonly nicheId: string;
  readonly city: string;
  readonly phone: NormalizedPhone | null;
  readonly score: number;
  readonly reasons: readonly string[];
  readonly audit: SiteAudit | null;
  readonly status: LeadStatus;
  readonly notes: string;
  readonly proposal: Proposal | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly contactedAt: string | null;
}
