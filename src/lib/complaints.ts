// Queja de «no contestan» en las reseñas de Google: la señal más clara de que
// a ese negocio le sirve un agente de WhatsApp que atienda cuando nadie puede.

export interface ReviewText {
  readonly text: string;
  readonly when: string | null;
}

export interface UnansweredComplaint {
  /** La frase de la reseña que lo dice, recortada. */
  readonly quote: string;
  readonly when: string | null;
  /** Cuántas de las reseñas leídas se quejan de lo mismo. */
  readonly count: number;
}

const MAX_QUOTE = 120;
const CONTEXT_BEFORE = 30; // caracteres que se dejan antes de la queja en una frase larga

const UNANSWERED =
  /\b(no\s+(me\s+|nos\s+|les\s+|le\s+)?(contestan|contesta|contestaron|responden|responde|respondieron|atienden|atiende|devuelven|devolvieron)|(nunca|jam[aá]s)\s+(contestan|contesta|responden|responde|atienden)|no\s+hay\s+respuesta|sin\s+respuesta|(dejan|dejaron)\s+en\s+visto|imposible\s+comunicarse|no\s+(cogen|cogieron)\s+(el\s+)?(tel[eé]fono|celular|whatsapp))/i;

// En una frase larga arranca un poco antes de la queja, para que la cita no la deje por fuera.
function windowAround(sentence: string, matchAt: number): string {
  const rawStart = Math.max(0, matchAt - CONTEXT_BEFORE);
  const space = sentence.indexOf(" ", rawStart);
  const start = rawStart === 0 ? 0 : space >= 0 && space < matchAt ? space + 1 : matchAt;
  const prefix = start > 0 ? "…" : "";
  const body = sentence.slice(start);
  if (prefix.length + body.length <= MAX_QUOTE) return `${prefix}${body}`;
  return `${prefix}${body.slice(0, MAX_QUOTE - prefix.length - 1).trim()}…`;
}

function quoteFrom(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const sentence = clean.split(/(?<=[.!?])\s+/).find((s) => UNANSWERED.test(s)) ?? clean;
  if (sentence.length <= MAX_QUOTE) return sentence;
  return windowAround(sentence, Math.max(0, sentence.search(UNANSWERED)));
}

export function findUnansweredComplaint(reviews: readonly ReviewText[]): UnansweredComplaint | null {
  const complaints = reviews.filter((review) => UNANSWERED.test(review.text));
  const [first] = complaints;
  if (!first) return null;
  return { quote: quoteFrom(first.text), when: first.when, count: complaints.length };
}
