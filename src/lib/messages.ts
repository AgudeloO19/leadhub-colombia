// Primer mensaje de WhatsApp: corto, personal, con una razón concreta
// y una salida fácil para quien no quiere que lo contacten.

import type { Niche } from "./niches";

export interface Sender {
  readonly name: string;
  readonly company: string;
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

export function buildFirstMessage(ctx: MessageContext, sender: Sender): string {
  return [
    `Hola, ¿qué tal? Soy ${sender.name}, de ${sender.company}.`,
    observation(ctx),
    `Nosotros ${ctx.niche.hook}.`,
    "¿Te puedo enviar una propuesta corta, sin compromiso, con ideas para tu negocio?",
    "Si prefieres que no te escriba más, dímelo y no vuelvo a contactarte.",
  ].join("\n\n");
}

export function senderFromEnv(): Sender {
  return {
    name: process.env.SENDER_NAME?.trim() || "Tu nombre",
    company: process.env.SENDER_COMPANY?.trim() || "Tu empresa",
  };
}
