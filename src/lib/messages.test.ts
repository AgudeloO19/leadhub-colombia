import { expect, test } from "vitest";
import { buildFirstMessage } from "./messages";
import { findNiche } from "./niches";

const sender = { name: "Jorge", company: "DTA" };
const niche = findNiche("clinicas")!;

test("menciona las reseñas cuando el negocio tiene volumen", () => {
  const msg = buildFirstMessage(
    { businessName: "Clínica Sonrisa", city: "Medellín", niche, hasWebsite: true, reviewCount: 247 },
    sender,
  );
  expect(msg).toContain("más de 240 reseñas");
  expect(msg).toContain("Soy Jorge, de DTA");
});

test("menciona la falta de web cuando aplica", () => {
  const msg = buildFirstMessage(
    { businessName: "Dental Plus", city: "Bogotá", niche, hasWebsite: false, reviewCount: 4 },
    sender,
  );
  expect(msg).toContain("todavía no tienen página web");
});

test("siempre incluye la opción de no ser contactado", () => {
  const msg = buildFirstMessage(
    { businessName: "X", city: "Medellín", niche, hasWebsite: true, reviewCount: 0 },
    sender,
  );
  expect(msg).toContain("no vuelvo a contactarte");
});
