import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { PricesManager } from "@/components/PricesManager";
import { listClinicProcedures, listProcedurePrices } from "@/lib/cached";
import { requirePage } from "@/lib/guard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "الأسعار" };

export default async function PricesPage() {
  const user = await requirePage("prices");
  if (user.role !== "admin") notFound();
  const [prices, procedures] = await Promise.all([listProcedurePrices(), listClinicProcedures()]);
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="الإدارة"
        title="أسعار الإجراءات"
        description="حساب الإدارة فقط. أضيفي إجراءً جديداً أو عدّلي سعره، فيظهر في سجل زيارة الطبيبة."
      />
      <PricesManager key={procedures.map((item) => item.id).join(",")} prices={prices} procedures={procedures} />
    </div>
  );
}
