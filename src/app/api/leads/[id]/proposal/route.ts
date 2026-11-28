import { fail, ok } from "@/lib/api";
import { NotFoundError } from "@/lib/leads";
import { generateProposal } from "@/lib/proposal";
import { leadRepository } from "@/lib/store";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const lead = await leadRepository.findById(id);
    if (!lead) throw new NotFoundError("Lead no encontrado");
    const proposal = await generateProposal(lead);
    return ok(await leadRepository.update(id, { proposal }));
  } catch (error: unknown) {
    return fail(error);
  }
}
