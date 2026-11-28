"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ContactDraft } from "@/lib/leads";
import { LEAD_STATUSES, STATUS_LABELS, type Lead, type LeadStatus } from "@/lib/types";
import { ProposalView } from "./ProposalView";
import styles from "./lead.module.css";

interface LeadWorkspaceProps {
  readonly lead: Lead;
  readonly draft: ContactDraft;
}

async function callApi(url: string, method: "POST" | "PATCH", body?: unknown): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (response.ok) return null;
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    return payload?.error ?? `Error ${response.status}`;
  } catch {
    return "No hay conexión con el servidor.";
  }
}

export function LeadWorkspace({ lead, draft }: LeadWorkspaceProps) {
  const router = useRouter();
  const [message, setMessage] = useState(draft.message);
  const [notes, setNotes] = useState(lead.notes);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const base = `/api/leads/${encodeURIComponent(lead.id)}`;

  function run(action: () => Promise<string | null>, success: string) {
    setFeedback(null);
    startTransition(async () => {
      const error = await action();
      setFeedback(error ?? success);
      if (!error) router.refresh();
    });
  }

  const setStatus = (status: LeadStatus) =>
    run(() => callApi(base, "PATCH", { status }), `Estado: ${STATUS_LABELS[status]}`);

  function openWhatsapp() {
    if (!draft.whatsappUrl) return;
    const url = new URL(draft.whatsappUrl);
    url.searchParams.set("text", message);
    window.open(url.toString(), "_blank", "noopener,noreferrer");
    if (lead.status === "nuevo") setStatus("contactado");
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setFeedback("Mensaje copiado.");
    } catch {
      setFeedback("No se pudo copiar; selecciona el texto manualmente.");
    }
  }

  const blocked = lead.status === "no_contactar";

  return (
    <div className={styles.grid}>
      <section aria-labelledby="why-heading" className={styles.panel}>
        <h2 id="why-heading" className={styles.panelTitle}>¿Por qué este negocio?</h2>
        <ul className={styles.reasons}>
          {lead.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        {lead.website && (
          <button
            type="button"
            className="btn btn-ghost no-print"
            disabled={pending}
            onClick={() => run(() => callApi(`${base}/audit`, "POST"), "Sitio revisado; puntaje actualizado.")}
          >
            {lead.audit ? "Volver a revisar el sitio web" : "Revisar su sitio web"}
          </button>
        )}
      </section>

      <section aria-labelledby="contact-heading" className={`${styles.panel} ${styles.contact} no-print`}>
        <h2 id="contact-heading" className={styles.panelTitle}>Primer mensaje</h2>
        {blocked ? (
          <p className="muted">Este negocio pidió no ser contactado.</p>
        ) : (
          <>
            <label className="field">
              Puedes editarlo antes de enviarlo
              <textarea rows={11} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>
            <div className={styles.actions}>
              {draft.whatsappUrl ? (
                <button type="button" className="btn btn-go" onClick={openWhatsapp}>
                  Abrir en WhatsApp
                </button>
              ) : (
                <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
                  {lead.source === "demo"
                    ? "Negocio de demostración: WhatsApp desactivado."
                    : lead.phone
                      ? "Es un número fijo: mejor llamar."
                      : "No tiene teléfono público."}
                </span>
              )}
              <button type="button" className="btn btn-ghost" onClick={copyMessage}>
                Copiar
              </button>
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="pipeline-heading" className={`${styles.panel} no-print`}>
        <h2 id="pipeline-heading" className={styles.panelTitle}>Seguimiento</h2>
        <div className={styles.statusRow} role="group" aria-label="Estado del lead">
          {LEAD_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={styles.statusBtn}
              aria-pressed={lead.status === status}
              disabled={pending}
              onClick={() => setStatus(status)}
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
        </div>
        <label className="field" style={{ marginTop: "var(--space-4)" }}>
          Notas
          <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={5000} />
        </label>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ marginTop: "var(--space-3)" }}
          disabled={pending || notes === lead.notes}
          onClick={() => run(() => callApi(base, "PATCH", { notes }), "Notas guardadas.")}
        >
          Guardar notas
        </button>
        {lead.contactedAt && (
          <p className="muted" style={{ fontSize: "var(--text-sm)" }}>
            Contactado el {new Date(lead.contactedAt).toLocaleDateString("es-CO", { dateStyle: "long" })}
          </p>
        )}
      </section>

      <section aria-labelledby="proposal-heading" className={`${styles.panel} ${styles.proposal}`}>
        <div className={styles.proposalHead}>
          <h2 id="proposal-heading" className={styles.panelTitle}>Propuesta</h2>
          <div className={`${styles.actions} no-print`}>
            <button
              type="button"
              className="btn"
              disabled={pending}
              onClick={() => run(() => callApi(`${base}/proposal`, "POST"), "Propuesta generada.")}
            >
              {pending ? "Trabajando…" : lead.proposal ? "Regenerar" : "Generar propuesta"}
            </button>
            {lead.proposal && (
              <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
                Imprimir / PDF
              </button>
            )}
          </div>
        </div>
        {lead.proposal ? (
          <ProposalView proposal={lead.proposal} businessName={lead.name} />
        ) : (
          <p className="muted">Genera una propuesta para enviarla cuando el negocio responda.</p>
        )}
      </section>

      <p role="status" className={`${styles.feedback} no-print`}>
        {feedback}
      </p>
    </div>
  );
}
