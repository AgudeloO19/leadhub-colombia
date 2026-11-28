import { z } from "zod";
import { fail, ok } from "@/lib/api";
import { runSearch } from "@/lib/leads";

const bodySchema = z.object({
  nicheId: z.string().min(1).max(40),
  term: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(60),
});

export async function POST(request: Request) {
  try {
    const { nicheId, term, city } = bodySchema.parse(await request.json());
    return ok(await runSearch(nicheId, term, city));
  } catch (error: unknown) {
    return fail(error);
  }
}
