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

test("incluye el sitio web solo cuando está configurado", () => {
  const ctx = { businessName: "Café Sol", city: "Cali", niche: findNiche("otro")!, hasWebsite: true, reviewCount: 3 };
  expect(buildFirstMessage(ctx, { ...sender, website: "https://aegisia.co" })).toContain("https://aegisia.co");
  expect(buildFirstMessage(ctx, sender)).not.toContain("http");
});

test("usa la apertura personalizada y conserva saludo y opción de no contacto", () => {
  const ctx = { businessName: "Café Sol", city: "Cali", niche, hasWebsite: true, reviewCount: 300 };
  const msg = buildFirstMessage(ctx, sender, "Vi que muchos clientes los buscan por WhatsApp para reservar.");
  expect(msg).toContain("muchos clientes los buscan");
  expect(msg).not.toContain("reseñas en Google");
  expect(msg).toContain("Soy Jorge, de DTA");
  expect(msg).toContain("no vuelvo a contactarte");
});
