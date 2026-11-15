import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { requireStaff } from "@/lib/session/staff";
import { getOccurrenceDetail } from "@/lib/occurrences/queries";
import { DashboardOccurrenceDetailContent } from "./_components/content";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DashboardOccurrenceDetailPage({
  params,
}: PageProps) {
  const session = await requireStaff();
  const { id } = await params;
  const occurrence = await getOccurrenceDetail(id);

  if (!occurrence) {
    return (
      <PageShell>
        <p className="text-sm font-semibold">Ocorrência não encontrada.</p>
        <Link
          href="/dashboard/ocorrencias"
          className="mt-3 inline-block text-sm text-primary hover:underline"
        >
          Voltar à lista
        </Link>
      </PageShell>
    );
  }

  return (
    <DashboardOccurrenceDetailContent
      occurrence={occurrence}
      currentActorId={session.staff.id}
    />
  );
}
