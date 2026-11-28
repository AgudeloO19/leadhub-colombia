"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Niche } from "@/lib/niches";
import styles from "./dashboard.module.css";

interface SearchPanelProps {
  readonly niches: readonly Niche[];
  readonly cities: readonly string[];
}

interface SearchResult {
  readonly found: number;
  readonly created: number;
  readonly updated: number;
}

export function SearchPanel({ niches, cities }: SearchPanelProps) {
  const router = useRouter();
  const [nicheId, setNicheId] = useState(niches[0].id);
  const [term, setTerm] = useState(niches[0].searchTerms[0] ?? "");
  const [city, setCity] = useState(cities[0]);
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const niche = niches.find((n) => n.id === nicheId) ?? niches[0];

  function changeNiche(id: string) {
    const next = niches.find((n) => n.id === id);
    setNicheId(id);
    setTerm(next?.searchTerms[0] ?? "");
  }

  function search(event: React.FormEvent) {
    event.preventDefault();
    setStatus(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nicheId, term, city }),
        });
        const body = (await response.json()) as { data: SearchResult | null; error: string | null };
        if (!response.ok || !body.data) {
          setStatus(body.error ?? "No se pudo completar la búsqueda.");
          return;
        }
        const { found, created } = body.data;
        setStatus(`Se encontraron ${found} negocios (${created} nuevos).`);
        router.refresh();
      } catch {
        setStatus("No hay conexión con el servidor.");
      }
    });
  }

  return (
    <section aria-labelledby="search-heading" className={styles.searchCard}>
      <h2 id="search-heading" className="display" style={{ fontSize: "var(--text-lg)" }}>
        Buscar negocios
      </h2>
      <form onSubmit={search} className={styles.searchForm}>
        <label className="field">
          Rubro
          <select value={nicheId} onChange={(e) => changeNiche(e.target.value)}>
            {niches.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Qué buscar en Google
          <input
            list="search-terms"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ej. veterinaria"
            required
            minLength={2}
            maxLength={80}
          />
          <datalist id="search-terms">
            {niche.searchTerms.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </label>
        <label className="field">
          Ciudad
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn" disabled={isPending}>
          {isPending ? "Buscando…" : "Buscar"}
        </button>
      </form>
      <p role="status" className="muted" style={{ minHeight: "1.5em", margin: "var(--space-3) 0 0", fontSize: "var(--text-sm)" }}>
        {status}
      </p>
    </section>
  );
}
