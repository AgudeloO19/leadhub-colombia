import { z } from "zod";
import { fail, ok } from "@/lib/api";
import { NotFoundError } from "@/lib/leads";
import { leadRepository } from "@/lib/store";
import { LEAD_STATUSES } from "@/lib/types";

const patchSchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    notes: z.string().max(5000).optional(),
  })
  .strict();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const changes = patchSchema.parse(await request.json());
    const current = await leadRepository.findById(id);
    if (!current) throw new NotFoundError("Lead no encontrado");

    const contactedAt =
      changes.status === "contactado" && !current.contactedAt ? new Date().toISOString() : current.contactedAt;
    return ok(await leadRepository.update(id, { ...changes, contactedAt }));
  } catch (error: unknown) {
    return fail(error);
  }
}
