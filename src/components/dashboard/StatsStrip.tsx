import type { Lead } from "@/lib/types";
import styles from "./dashboard.module.css";

interface StatsStripProps {
  readonly leads: readonly Lead[];
}

export function StatsStrip({ leads }: StatsStripProps) {
  const stats = [
    { label: "Negocios encontrados", value: leads.length },
    { label: "Con WhatsApp", value: leads.filter((l) => l.phone?.kind === "mobile").length },
    { label: "Oportunidad alta (70+)", value: leads.filter((l) => l.score >= 70).length },
    { label: "Contactados", value: leads.filter((l) => l.contactedAt).length },
    { label: "Ganados", value: leads.filter((l) => l.status === "ganado").length },
  ];
  return (
    <dl className={styles.stats}>
      {stats.map((stat) => (
        <div key={stat.label} className={styles.stat}>
          <dt>{stat.label}</dt>
          <dd className="score">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
