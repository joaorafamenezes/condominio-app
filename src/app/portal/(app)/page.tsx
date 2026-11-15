import { Suspense } from "react";
import { requireResident } from "@/lib/session/resident";
import {
  getOccurrenceStatusCounts,
  listOccurrences,
} from "@/lib/occurrences/queries";
import type { OccurrenceCategory } from "@/lib/constants/categories";
import type { OccurrenceStatus } from "@/lib/constants/statuses";
import { OccurrencesList } from "@/components/occurrences-list";

export const instant = false;

type PageProps = {
  searchParams: Promise<{
    status?: string;
    categoria?: string;
    page?: string;
  }>;
};

export default async function PortalHomePage({ searchParams }: PageProps) {
  const resident = await requireResident();
  const params = await searchParams;
  const status =
    (params.status as OccurrenceStatus | "todos" | undefined) ?? "todos";
  const category =
    (params.categoria as OccurrenceCategory | "todas" | undefined) ?? "todas";
  const page = Number(params.page ?? "1") || 1;

  const [{ items, total, pageSize }, statusCounts] = await Promise.all([
    listOccurrences({ status, category, page }),
    getOccurrenceStatusCounts(category),
  ]);

  return (
    <Suspense fallback={null}>
      <OccurrencesList
        audience="portal"
        items={items}
        total={total}
        page={page}
        pageSize={pageSize}
        statusCounts={statusCounts}
        currentResidentId={resident.id}
        contextLabel="Painel do residente"
        contextHint={resident.unit}
        breadcrumbs="Condomínio / Portal do Morador"
      />
    </Suspense>
  );
}
