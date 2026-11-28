import { LeadList } from "@/components/dashboard/LeadList";
import { SearchPanel } from "@/components/dashboard/SearchPanel";
import { StatsStrip } from "@/components/dashboard/StatsStrip";
import { StatusFilter } from "@/components/dashboard/StatusFilter";
import { CITIES, NICHES } from "@/lib/niches";
import { isDemoMode } from "@/lib/places";
import { leadRepository } from "@/lib/store";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  readonly searchParams: Promise<{ estado?: string; nicho?: string; wa?: string }>;
}

function isStatus(value: string | undefined): value is LeadStatus {
  return LEAD_STATUSES.includes(value as LeadStatus);
}

function applyFilters(leads: readonly Lead[], estado?: string, nicho?: string, wa?: string): Lead[] {
  return leads
    .filter((lead) => (isStatus(estado) ? lead.status === estado : lead.status !== "no_contactar"))
    .filter((lead) => !nicho || lead.nicheId === nicho)
    .filter((lead) => wa !== "1" || lead.phone?.kind === "mobile")
    .toSorted((a, b) => b.score - a.score);
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const { estado, nicho, wa } = await searchParams;
  const all = await leadRepository.findAll();
  const leads = applyFilters(all, estado, nicho, wa);

  return (
    <main className="shell">
      <header>
        <p className="eyebrow">Prospección · Colombia</p>
        <h1 className="display" style={{ fontSize: "var(--text-hero)" }}>
          LeadHub
        </h1>
        <p className="muted" style={{ maxWidth: "52ch", marginTop: "var(--space-3)" }}>
          Encuentra negocios que necesitan automatización, mira por qué y escríbeles por WhatsApp con una
          propuesta lista.
        </p>
        {isDemoMode() && (
          <p className="banner">
            <strong>Modo demo:</strong> los negocios son inventados. Agrega <code>GOOGLE_PLACES_API_KEY</code> en{" "}
            <code>.env.local</code> para buscar negocios reales.
          </p>
        )}
      </header>

      <StatsStrip leads={all} />
      <SearchPanel niches={NICHES} cities={CITIES} />

      <section aria-labelledby="leads-heading" style={{ marginTop: "var(--space-section)" }}>
        <StatusFilter current={estado} nicho={nicho} wa={wa} niches={NICHES} />
        <h2 id="leads-heading" className="eyebrow" style={{ marginTop: "var(--space-6)" }}>
          {leads.length} {leads.length === 1 ? "negocio" : "negocios"} · ordenados por oportunidad
        </h2>
        <LeadList leads={leads} />
      </section>
    </main>
  );
}
