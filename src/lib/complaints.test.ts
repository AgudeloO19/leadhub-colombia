import { describe, expect, test } from "vitest";
import { findUnansweredComplaint } from "./complaints";

const review = (text: string, when: string | null = "hace 2 meses") => ({ rating: 2, text, when });

describe("findUnansweredComplaint", () => {
  test("encuentra la reseña que dice que nunca contestan y cita solo esa frase", () => {
    const complaint = findUnansweredComplaint([
      review("Muy buena ubicación."),
      review("El apartamento estaba bien. Pero nunca contestan el WhatsApp, toca ir hasta allá."),
    ]);
    expect(complaint).toEqual({
      quote: "Pero nunca contestan el WhatsApp, toca ir hasta allá.",
      when: "hace 2 meses",
      count: 1,
    });
  });

  test("reconoce varias formas de decirlo", () => {
    const frases = [
      "Llamé tres veces y no me contestaron.",
      "No responden los mensajes.",
      "Escribí y me dejaron en visto.",
      "Imposible comunicarse con ellos.",
      "No cogen el teléfono nunca.",
      "Sin respuesta desde hace una semana.",
    ];
    for (const frase of frases) {
      expect(findUnansweredComplaint([review(frase)]), frase).not.toBeNull();
    }
  });

  test("cuenta cuántas reseñas se quejan", () => {
    const complaint = findUnansweredComplaint([review("No contestan."), review("Nunca responden el correo.")]);
    expect(complaint?.count).toBe(2);
  });

  test("no confunde elogios ni otras quejas", () => {
    expect(
      findUnansweredComplaint([
        review("Responden rápido y son muy amables."),
        review("Me contestaron de inmediato por WhatsApp."),
        review("El precio del arriendo subió mucho."),
      ]),
    ).toBeNull();
  });

  test("recorta las citas muy largas", () => {
    const larga = `No contestan ${"nunca ".repeat(40)}y eso es todo.`;
    const complaint = findUnansweredComplaint([review(larga)]);
    expect(complaint!.quote.length).toBeLessThanOrEqual(120);
    expect(complaint!.quote.endsWith("…")).toBe(true);
  });

  test("en una frase larga, la cita arranca cerca de la queja para que no se corte", () => {
    const relleno = "el contrato tenía cláusulas raras, el inmueble llegó sucio y el depósito nunca apareció completo";
    const complaint = findUnansweredComplaint([review(`Muy mala experiencia porque ${relleno}, y jamás contestan el WhatsApp ni los correos que uno manda`)]);
    expect(complaint!.quote.startsWith("…")).toBe(true);
    expect(complaint!.quote).toContain("jamás contestan el WhatsApp");
    expect(complaint!.quote.length).toBeLessThanOrEqual(120);
  });

  test("sin reseñas no hay queja", () => {
    expect(findUnansweredComplaint([])).toBeNull();
  });
});
