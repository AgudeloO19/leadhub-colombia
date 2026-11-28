import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadWorkspace } from "@/components/lead/LeadWorkspace";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { contactDraft } from "@/lib/leads";
import { findNiche } from "@/lib/niches";
import { formatPhone } from "@/lib/phone";
import { leadRepository } from "@/lib/store";
import styles from "@/components/lead/lead.module.css";

export const dynamic = "force-dynamic";

interface PageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function LeadPage({ params }: PageProps) {
  const { id } = await params;
  const lead = await leadRepository.findById(decodeURIComponent(id));
  if (!lead) notFound();

  const draft = contactDraft(lead);
  const niche = findNiche(lead.nicheId);

  return (
    <main className="shell">
      <Link href="/" className="no-print muted" style={{ fontSize: "var(--text-sm)" }}>
        ← Volver a la lista
      </Link>

      <header className={styles.header}>
        <div>
          <p className="eyebrow">
            {niche?.label ?? "Negocio"} · {lead.city}
            {lead.source === "demo" && " · DEMO"}
          </p>
          <h1 className="display" style={{ fontSize: "clamp(2rem, 1.4rem + 3vw, 3.6rem)" }}>
            {lead.name}
          </h1>
          <p className="muted" style={{ marginTop: "var(--space-3)" }}>
            {lead.address}
            {lead.phone && <> · {formatPhone(lead.phone)} ({lead.phone.kind === "mobile" ? "celular" : "fijo"})</>}
            {lead.rating !== null && <> · ★ {lead.rating.toFixed(1)} con {lead.reviewCount} reseñas</>}
          </p>
          <p className={`${styles.links} no-print`}>
            {lead.website && (
              <a href={lead.website} target="_blank" rel="noopener noreferrer">
                Sitio web ↗
              </a>
            )}
            {lead.mapsUrl && (
              <a href={lead.mapsUrl} target="_blank" rel="noopener noreferrer">
                Google Maps ↗
              </a>
            )}
          </p>
        </div>
        <div className={styles.scoreBlock}>
          <ScoreBadge score={lead.score} size="clamp(4rem, 3rem + 4vw, 6.5rem)" />
          <span className="muted">de 100</span>
        </div>
      </header>

      <LeadWorkspace lead={lead} draft={draft} />
    </main>
  );
}
