import Link from "next/link";
import type { Niche } from "@/lib/niches";
import { LEAD_STATUSES, STATUS_LABELS } from "@/lib/types";
import styles from "./dashboard.module.css";

interface StatusFilterProps {
  readonly current?: string;
  readonly nicho?: string;
  readonly wa?: string;
  readonly niches: readonly Niche[];
}

function href(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams(
    Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString();
  return query ? `/?${query}` : "/";
}

export function StatusFilter({ current, nicho, wa, niches }: StatusFilterProps) {
  const tabs = [{ value: undefined, label: "Activos" }, ...LEAD_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))];
  return (
    <nav aria-label="Filtros" className={styles.filters}>
      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={href({ estado: tab.value, nicho, wa })}
            className={styles.tab}
            aria-current={current === tab.value ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      <div className={styles.tabs}>
        <Link href={href({ estado: current, wa })} className={styles.tab} aria-current={!nicho ? "page" : undefined}>
          Todos los rubros
        </Link>
        {niches.map((n) => (
          <Link
            key={n.id}
            href={href({ estado: current, nicho: n.id, wa })}
            className={styles.tab}
            aria-current={nicho === n.id ? "page" : undefined}
          >
            {n.label}
          </Link>
        ))}
        <Link
          href={href({ estado: current, nicho, wa: wa === "1" ? undefined : "1" })}
          className={styles.tab}
          aria-current={wa === "1" ? "page" : undefined}
        >
          Solo con WhatsApp
        </Link>
      </div>
    </nav>
  );
}
