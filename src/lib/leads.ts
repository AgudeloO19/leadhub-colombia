// Casos de uso: buscar negocios, revisar su sitio y preparar el contacto.

import { findNiche, type Niche } from "./niches";
import { buildFirstMessage, senderFromEnv } from "./messages";
import { normalizeColombianPhone, whatsappLink } from "./phone";
import { searchBusinesses } from "./places";
import { scoreBusiness } from "./scoring";
import { auditWebsite } from "./site-audit";
import { leadRepository } from "./store";
import type { BusinessInput, Lead } from "./types";

export class NotFoundError extends Error {}

function requireNiche(nicheId: string): Niche {
  const niche = findNiche(nicheId);
  if (!niche) throw new NotFoundError(`Nicho desconocido: ${nicheId}`);
  return niche;
}

export function buildLead(business: BusinessInput, niche: Niche, city: string, now: Date = new Date()): Lead {
  const phone = normalizeColombianPhone(business.phoneRaw);
  const { score, reasons } = scoreBusiness(business, phone, niche, null, now);
  const timestamp = now.toISOString();
  return {
    ...business,
    nicheId: niche.id,
    city,
    phone,
    score,
    reasons,
    audit: null,
    status: "nuevo",
    notes: "",
    proposal: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    contactedAt: null,
  };
}

export async function runSearch(nicheId: string, term: string, city: string) {
  const niche = requireNiche(nicheId);
  const businesses = await searchBusinesses(term, city);
  const leads = businesses.map((business) => buildLead(business, niche, city));
  const { created, updated } = await leadRepository.upsertMany(leads);
  return { found: leads.length, created, updated };
}

export async function auditLead(id: string): Promise<Lead> {
  const lead = await leadRepository.findById(id);
  if (!lead) throw new NotFoundError("Lead no encontrado");
  if (!lead.website) return lead;

  const audit = await auditWebsite(lead.website);
  const { score, reasons } = scoreBusiness(lead, lead.phone, requireNiche(lead.nicheId), audit);
  return (await leadRepository.update(id, { audit, score, reasons }))!;
}

export interface ContactDraft {
  readonly message: string;
  readonly whatsappUrl: string | null;
}

export function contactDraft(lead: Lead, opening?: string): ContactDraft {
  const niche = requireNiche(lead.nicheId);
  const message = buildFirstMessage(
    {
      businessName: lead.name,
      city: lead.city,
      niche,
      hasWebsite: Boolean(lead.website),
      reviewCount: lead.reviewCount,
    },
    senderFromEnv(),
    opening,
  );
  // Los leads demo usan números inventados: nunca generamos enlace para ellos.
  const whatsappUrl = lead.phone && lead.source !== "demo" ? whatsappLink(lead.phone, message) : null;
  return { message, whatsappUrl };
}
