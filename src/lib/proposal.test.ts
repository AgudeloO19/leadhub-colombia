import { expect, test } from "vitest";
import { findNiche } from "./niches";
import { buildLead } from "./leads";
import { clientFacingReasons, templateProposal } from "./proposal";

const NOW = new Date("2026-11-06T12:00:00Z");

test("la propuesta de plantilla no muestra señales internas al cliente", () => {
  const lead = buildLead(
    {
      id: "p1",
      name: "Clínica Sonrisa",
      address: "",
      phoneRaw: "3105551234",
      website: null,
      rating: 4.6,
      reviewCount: 240,
      category: null,
      mapsUrl: null,
      source: "demo",
    },
    findNiche("clinicas")!,
    "Medellín",
    NOW,
  );
  const proposal = templateProposal(lead, NOW);
  expect(proposal.diagnosis).toContain("No tiene sitio web");
  expect(proposal.diagnosis.join(" ")).not.toMatch(/WhatsApp:|Rubro con/);
  expect(proposal.solutions).toHaveLength(3);
  expect(proposal.solutions[0].price).toMatch(/\$/);
});

test("clientFacingReasons filtra solo las razones internas", () => {
  expect(clientFacingReasons(["Rubro con alta necesidad", "Sin teléfono público", "Sitio sin HTTPS"])).toEqual([
    "Sitio sin HTTPS",
  ]);
});
