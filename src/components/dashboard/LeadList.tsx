import Link from "next/link";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { formatPhone } from "@/lib/phone";
import { STATUS_LABELS, type Lead } from "@/lib/types";
import styles from "./dashboard.module.css";

interface LeadListProps {
  readonly leads: readonly Lead[];
}

function PhoneChip({ lead }: { lead: Lead }) {
  if (!lead.phone) return <span className="chip">Sin teléfono</span>;
  if (lead.phone.kind === "mobile") return <span className="chip chip-go">WhatsApp · {formatPhone(lead.phone)}</span>;
  return <span className="chip">Fijo · {formatPhone(lead.phone)}</span>;
}

export function LeadList({ leads }: LeadListProps) {
  if (leads.length === 0) {
    return (
      <p className={styles.empty}>
        Aún no hay negocios aquí. Haz una búsqueda arriba: elige un rubro y una ciudad.
      </p>
    );
  }

  return (
    <ol className={styles.list}>
      {leads.map((lead) => (
        <li key={lead.id}>
          <Link href={`/leads/${encodeURIComponent(lead.id)}`} className={styles.row}>
            <ScoreBadge score={lead.score} />
            <div className={styles.rowBody}>
              <h3 className={styles.rowTitle}>{lead.name}</h3>
              <p className={styles.rowMeta}>
                {lead.category ?? "Negocio"} · {lead.city}
                {lead.rating !== null && ` · ★ ${lead.rating.toFixed(1)} (${lead.reviewCount})`}
              </p>
              <p className={styles.rowReasons}>{lead.reasons.slice(1, 4).join(" · ")}</p>
            </div>
            <div className={styles.rowSide}>
              <PhoneChip lead={lead} />
              {lead.status !== "nuevo" && <span className="chip chip-status">{STATUS_LABELS[lead.status]}</span>}
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}
