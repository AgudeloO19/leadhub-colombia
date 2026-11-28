// Normalización de teléfonos colombianos (plan de numeración vigente desde 2021):
//  - Celular: 10 dígitos que empiezan por 3 (3xx xxx xxxx) → suelen tener WhatsApp
//  - Fijo:    10 dígitos que empiezan por 60 (601 Bogotá, 604 Medellín, ...)

export type PhoneKind = "mobile" | "landline" | "unknown";

export interface NormalizedPhone {
  readonly national: string; // 10 dígitos, sin indicativo
  readonly e164: string; // +57XXXXXXXXXX
  readonly kind: PhoneKind;
}

const COUNTRY_CODE = "57";
const NATIONAL_LENGTH = 10;

export function normalizeColombianPhone(raw: string | null | undefined): NormalizedPhone | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  const national =
    digits.length === NATIONAL_LENGTH + COUNTRY_CODE.length && digits.startsWith(COUNTRY_CODE)
      ? digits.slice(COUNTRY_CODE.length)
      : digits;

  if (national.length !== NATIONAL_LENGTH) return null;

  const kind: PhoneKind = national.startsWith("3")
    ? "mobile"
    : national.startsWith("60")
      ? "landline"
      : "unknown";

  return { national, e164: `+${COUNTRY_CODE}${national}`, kind };
}

export function formatPhone(phone: NormalizedPhone): string {
  const n = phone.national;
  return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

/** Enlace wa.me que abre el chat con el mensaje listo. Solo para celulares. */
export function whatsappLink(phone: NormalizedPhone, message: string): string | null {
  if (phone.kind !== "mobile") return null;
  return `https://wa.me/${COUNTRY_CODE}${phone.national}?text=${encodeURIComponent(message)}`;
}
