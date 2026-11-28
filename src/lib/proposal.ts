// Propuesta comercial para un lead. Con ANTHROPIC_API_KEY la redacta Claude
// a partir de los datos reales del negocio; sin key se arma desde el catálogo.

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { findNiche, formatCop, type Niche } from "./niches";
import type { Lead, Proposal } from "./types";

const MODEL = "claude-opus-5-5";

const proposalSchema = z.object({
  summary: z.string(),
  diagnosis: z.array(z.string()),
  solutions: z.array(
    z.object({ title: z.string(), description: z.string(), price: z.string(), timeline: z.string() }),
  ),
  nextStep: z.string(),
});

const SYSTEM_PROMPT = `Eres consultor comercial de una empresa colombiana de desarrollo de software y automatización.
Redactas propuestas breves para pequeños y medianos negocios en Colombia: tono cercano, profesional, en español de Colombia, tuteando.
Basa el diagnóstico solo en los datos que recibes; no inventes cifras ni hechos del negocio.
El diagnóstico lo lee el dueño del negocio: habla de su operación y sus clientes, no de cómo lo encontramos ni de cómo lo vamos a contactar.
Elige de 2 a 3 soluciones del catálogo que mejor encajen con las señales del negocio y respeta sus rangos de precio y plazos.
El resumen debe caber en 2 o 3 frases. El siguiente paso propone una llamada corta de 15 minutos.`;

function nicheOf(lead: Lead): Niche {
  return findNiche(lead.nicheId) ?? findNiche("otro")!;
}

// Señales que sirven al vendedor pero no tienen sentido en un documento para el cliente.
const INTERNAL_REASON = /^(Rubro con|Tiene celular|Solo tiene teléfono|Sin teléfono)/;

export function clientFacingReasons(reasons: readonly string[]): string[] {
  return reasons.filter((reason) => !INTERNAL_REASON.test(reason));
}

function priceRange(from: number, to: number): string {
  return `${formatCop(from)} – ${formatCop(to)}`;
}

export function templateProposal(lead: Lead, now: Date = new Date()): Proposal {
  const niche = nicheOf(lead);
  return {
    summary: `Para ${lead.name} proponemos automatizar la atención y el seguimiento de clientes, para que el equipo dedique su tiempo a atender y no a responder lo mismo una y otra vez.`,
    diagnosis: [...clientFacingReasons(lead.reasons).slice(0, 4), ...niche.pains.slice(0, 2)],
    solutions: niche.solutions.map((s) => ({
      title: s.title,
      description: s.description,
      price: priceRange(s.priceFromCop, s.priceToCop),
      timeline: s.weeks,
    })),
    nextStep: "Agendemos una llamada de 15 minutos para conocer tu operación y ajustar la propuesta.",
    generatedBy: "plantilla",
    generatedAt: now.toISOString(),
  };
}

function leadBrief(lead: Lead, niche: Niche): string {
  const catalog = niche.solutions
    .map((s) => `- ${s.title}: ${s.description} (${priceRange(s.priceFromCop, s.priceToCop)}, ${s.weeks})`)
    .join("\n");
  return [
    `Negocio: ${lead.name} (${lead.category ?? niche.label}) en ${lead.city}`,
    `Calificación en Google: ${lead.rating ?? "sin dato"} con ${lead.reviewCount} reseñas`,
    `Sitio web: ${lead.website ?? "no tiene"}`,
    `Señales detectadas:\n${lead.reasons.map((r) => `- ${r}`).join("\n")}`,
    `Dolores típicos del rubro:\n${niche.pains.map((p) => `- ${p}`).join("\n")}`,
    `Catálogo de soluciones:\n${catalog}`,
    lead.notes ? `Notas del vendedor: ${lead.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

async function claudeProposal(lead: Lead): Promise<Proposal | null> {
  const client = new Anthropic();
  // fallbacks "default": si el modelo rechaza la solicitud, el servidor la reintenta con otro modelo.
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(proposalSchema) },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: leadBrief(lead, nicheOf(lead)) }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  return { ...response.parsed_output, generatedBy: "claude", generatedAt: new Date().toISOString() };
}

export async function generateProposal(lead: Lead): Promise<Proposal> {
  if (!process.env.ANTHROPIC_API_KEY) return templateProposal(lead);
  try {
    return (await claudeProposal(lead)) ?? templateProposal(lead);
  } catch (error: unknown) {
    console.error("Claude no pudo generar la propuesta; se usa la plantilla", error);
    return templateProposal(lead);
  }
}
