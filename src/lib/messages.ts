// Primer mensaje de WhatsApp: corto, personal, con una razón concreta
// y una salida fácil para quien no quiere que lo contacten.

import type { Niche } from "./niches";

export interface Sender {
  readonly name: string;
  readonly company: string;
  readonly website?: string; // se incluye en el primer mensaje si está configurado
}

export interface MessageContext {
  readonly businessName: string;
  readonly city: string;
  readonly niche: Niche;
  readonly hasWebsite: boolean;
  readonly reviewCount: number;
}

function observation(ctx: MessageContext): string {
  if (ctx.reviewCount >= 50) {
    return `Vi que ${ctx.businessName} tiene más de ${Math.floor(ctx.reviewCount / 10) * 10} reseñas en Google, así que deben tener bastante movimiento.`;
  }
  if (!ctx.hasWebsite) {
    return `Encontré ${ctx.businessName} en Google Maps y noté que todavía no tienen página web.`;
  }
  return `Encontré ${ctx.businessName} en Google Maps buscando negocios en ${ctx.city}.`;
}

/**
 * `opening` reemplaza la observación genérica cuando hay un análisis del negocio.
 * El saludo, la invitación y la opción de no recibir más mensajes nunca cambian.
 */
export function buildFirstMessage(ctx: MessageContext, sender: Sender, opening?: string): string {
  const middle = opening?.trim() ? [opening.trim()] : [observation(ctx), `Nosotros ${ctx.niche.hook}.`];
  return [
    `Hola, ¿qué tal? Soy ${sender.name}, de ${sender.company}.`,
    ...middle,
    ...(sender.website ? [`Puedes ver lo que hacemos en ${sender.website}`] : []),
    "¿Te puedo enviar una propuesta corta, sin compromiso, con ideas para tu negocio?",
    "Si prefieres que no te escriba más, dímelo y no vuelvo a contactarte.",
  ].join("\n\n");
}

export function senderFromEnv(): Sender {
  return {
    name: process.env.SENDER_NAME?.trim() || "Tu nombre",
    company: process.env.SENDER_COMPANY?.trim() || "Tu empresa",
    website: process.env.SENDER_WEBSITE?.trim() || undefined,
  };
}
