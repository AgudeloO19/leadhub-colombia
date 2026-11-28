import { fail, ok } from "@/lib/api";
import { leadRepository } from "@/lib/store";

export async function GET() {
  try {
    return ok(await leadRepository.findAll());
  } catch (error: unknown) {
    return fail(error);
  }
}
