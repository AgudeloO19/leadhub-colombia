import { describe, expect, test } from "vitest";
import { findNiche } from "./niches";
import { normalizeColombianPhone } from "./phone";
import { scoreBusiness } from "./scoring";
import type { BusinessInput, SiteAudit } from "./types";

const clinicas = findNiche("clinicas")!;
const NOW = new Date("2026-11-06T12:00:00Z");

const base: BusinessInput = {
  id: "p1",
  name: "Clínica Sonrisa",
  address: "Cra 43A, Medellín",
  phoneRaw: "310 555 1234",
  website: null,
  rating: 4.6,
  reviewCount: 240,
  category: "Dentista",
  mapsUrl: null,
  source: "demo",
};

const goodSite: SiteAudit = {
  reachable: true,
  https: true,
  mobileFriendly: true,
  hasWhatsappWidget: true,
  hasOnlineBooking: true,
  copyrightYear: 2026,
  checkedAt: NOW.toISOString(),
};

describe("scoreBusiness", () => {
  test("una clínica con celular, sin web y muchas reseñas es oportunidad máxima", () => {
    const result = scoreBusiness(base, normalizeColombianPhone(base.phoneRaw), clinicas, null, NOW);
    expect(result.score).toBe(85);
    expect(result.reasons).toContain("No tiene sitio web");
  });

  test("un negocio con sitio moderno puntúa menos que uno sin sitio", () => {
    const withSite = { ...base, website: "https://sonrisa.co" };
    const phone = normalizeColombianPhone(base.phoneRaw);
    const modern = scoreBusiness(withSite, phone, clinicas, goodSite, NOW);
    const none = scoreBusiness(base, phone, clinicas, null, NOW);
    expect(modern.score).toBeLessThan(none.score);
  });

  test("suma señales de un sitio viejo y no adaptado a celular", () => {
    const withSite = { ...base, website: "http://sonrisa.co" };
    const oldSite: SiteAudit = { ...goodSite, https: false, mobileFriendly: false, copyrightYear: 2019 };
    const result = scoreBusiness(withSite, null, clinicas, oldSite, NOW);
    expect(result.reasons).toEqual(
      expect.arrayContaining(["Sitio no adaptado a celular", "Sitio desactualizado (© 2019)"]),
    );
  });

  test("una reseña que dice que no contestan suma y sale de segunda en los motivos", () => {
    const withSite = { ...base, website: "https://sonrisa.co" };
    const phone = normalizeColombianPhone(base.phoneRaw);
    const quiet = scoreBusiness(withSite, phone, clinicas, goodSite, NOW);
    const complaint = { quote: "Nunca contestan el WhatsApp.", when: "hace 2 meses", count: 2 };
    const result = scoreBusiness({ ...withSite, complaint }, phone, clinicas, goodSite, NOW);
    expect(result.score).toBe(quiet.score + 15);
    expect(result.reasons[1]).toBe("2 reseñas dicen que no contestan: «Nunca contestan el WhatsApp.» (hace 2 meses)");
  });

  test("nunca pasa de 100", () => {
    const lowRating = { ...base, rating: 3.2 };
    const result = scoreBusiness(lowRating, normalizeColombianPhone("3105551234"), clinicas, null, NOW);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});
