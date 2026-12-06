import { addClinicProcedure } from "@/lib/db";
import { ClinicError } from "@/lib/errors";
import { requireApi } from "@/lib/guard";
import { fail, readJson } from "@/lib/route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await requireApi("prices");
    if (user.role !== "admin") throw new ClinicError("إضافة الإجراءات من حساب الإدارة فقط", 403);
    const body = await readJson<{ label?: string; jaw?: boolean; notes?: boolean; price?: number; priceOne?: number; priceBoth?: number }>(request);
    const id = await addClinicProcedure(body);
    return Response.json({ id });
  } catch (error) {
    return fail(error);
  }
}
