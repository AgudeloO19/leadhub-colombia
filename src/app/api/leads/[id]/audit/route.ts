import { fail, ok } from "@/lib/api";
import { auditLead } from "@/lib/leads";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await auditLead(id));
  } catch (error: unknown) {
    return fail(error);
  }
}
