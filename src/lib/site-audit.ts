// Revisa el sitio web de un negocio para encontrar señales de oportunidad.
// Solo descarga la página principal, con límite de tiempo, tamaño y redirecciones,
// y rechaza direcciones internas (protección SSRF).

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { SiteAudit } from "./types";

const TIMEOUT_MS = 8_000;
const MAX_BYTES = 1_500_000;
const MAX_REDIRECTS = 3;

const BOOKING_PATTERN =
  /(reserva|agenda(r)? (tu|una)? ?cita|agendamiento|book(ing)?|calendly|doctoralia|agendapro|pedido en l[ií]nea|haz tu pedido|carrito|checkout|tienda en l[ií]nea)/i;
const WHATSAPP_PATTERN = /(wa\.me\/|api\.whatsapp\.com|web\.whatsapp\.com|whatsapp)/i;
const VIEWPORT_PATTERN = /<meta[^>]+name=["']viewport["']/i;
const COPYRIGHT_PATTERN = /(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(20\d{2})/gi;

export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const lower = ip.toLowerCase();
    if (lower.startsWith("::ffff:")) return isPrivateAddress(lower.slice(7));
    return lower === "::1" || lower === "::" || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower);
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Protocolo no permitido");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new Error("Dirección interna no permitida");
  }
}

async function readLimited(response: Response): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  await reader.cancel().catch(() => undefined);
  return new TextDecoder().decode(Buffer.concat(chunks));
}

async function fetchHomepage(startUrl: string): Promise<{ finalUrl: URL; html: string }> {
  let url = new URL(startUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicUrl(url);
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "User-Agent": "Mozilla/5.0 (LeadHub site check)", Accept: "text/html" },
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url);
      continue;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { finalUrl: url, html: await readLimited(response) };
  }
  throw new Error("Demasiadas redirecciones");
}

export function analyzeHtml(html: string, finalUrl: URL, checkedAt: Date): SiteAudit {
  const years = [...html.matchAll(COPYRIGHT_PATTERN)].map((m) => Number(m[1]));
  return {
    reachable: true,
    https: finalUrl.protocol === "https:",
    mobileFriendly: VIEWPORT_PATTERN.test(html),
    hasWhatsappWidget: WHATSAPP_PATTERN.test(html),
    hasOnlineBooking: BOOKING_PATTERN.test(html),
    copyrightYear: years.length > 0 ? Math.max(...years) : null,
    checkedAt: checkedAt.toISOString(),
  };
}

export async function auditWebsite(website: string): Promise<SiteAudit> {
  const now = new Date();
  try {
    const { finalUrl, html } = await fetchHomepage(website);
    return analyzeHtml(html, finalUrl, now);
  } catch (error: unknown) {
    console.warn("No se pudo revisar el sitio", website, error instanceof Error ? error.message : error);
    return {
      reachable: false,
      https: website.startsWith("https:"),
      mobileFriendly: false,
      hasWhatsappWidget: false,
      hasOnlineBooking: false,
      copyrightYear: null,
      checkedAt: now.toISOString(),
    };
  }
}
