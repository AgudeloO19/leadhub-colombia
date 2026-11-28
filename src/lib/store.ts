// Repositorio de leads en un archivo JSON local (data/leads.json).
// Suficiente para miles de leads; para varios usuarios, cambiar por Postgres
// manteniendo esta misma interfaz.

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Lead } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "leads.json");

export interface LeadRepository {
  findAll(): Promise<readonly Lead[]>;
  findById(id: string): Promise<Lead | null>;
  upsertMany(leads: readonly Lead[]): Promise<{ created: number; updated: number }>;
  update(id: string, changes: Partial<Lead>): Promise<Lead | null>;
}

async function readAll(): Promise<Lead[]> {
  try {
    return JSON.parse(await readFile(DATA_FILE, "utf8")) as Lead[];
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeAll(leads: readonly Lead[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(leads, null, 2), "utf8");
  await rename(tmp, DATA_FILE);
}

// Serializa las escrituras para no perder cambios con peticiones simultáneas.
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

/** Al volver a encontrar un negocio, se refrescan sus datos pero se conserva el trabajo comercial. */
function merge(existing: Lead, incoming: Lead): Lead {
  return {
    ...incoming,
    status: existing.status,
    notes: existing.notes,
    proposal: existing.proposal,
    audit: existing.audit ?? incoming.audit,
    score: existing.audit && !incoming.audit ? existing.score : incoming.score,
    reasons: existing.audit && !incoming.audit ? existing.reasons : incoming.reasons,
    createdAt: existing.createdAt,
    contactedAt: existing.contactedAt,
  };
}

export const leadRepository: LeadRepository = {
  findAll: () => readAll(),

  async findById(id) {
    return (await readAll()).find((lead) => lead.id === id) ?? null;
  },

  upsertMany: (incoming) =>
    exclusive(async () => {
      const current = await readAll();
      const byId = new Map(current.map((lead) => [lead.id, lead]));
      let created = 0;
      let updated = 0;
      for (const lead of incoming) {
        const existing = byId.get(lead.id);
        if (existing) updated++;
        else created++;
        byId.set(lead.id, existing ? merge(existing, lead) : lead);
      }
      await writeAll([...byId.values()]);
      return { created, updated };
    }),

  update: (id, changes) =>
    exclusive(async () => {
      const current = await readAll();
      const existing = current.find((lead) => lead.id === id);
      if (!existing) return null;
      const next: Lead = { ...existing, ...changes, id, updatedAt: new Date().toISOString() };
      await writeAll(current.map((lead) => (lead.id === id ? next : lead)));
      return next;
    }),
};
