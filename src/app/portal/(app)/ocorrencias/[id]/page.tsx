import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { requireResident } from "@/lib/session/resident";
import { getOccurrenceDetail } from "@/lib/occurrences/queries";
import { PortalOccurrenceDetailContent } from "./_components/content";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PortalOccurrenceDetailPage({
  params,
}: PageProps) {
  const resident = await requireResident();
  const { id } = await params;
  const occurrence = await getOccurrenceDetail(id);

  if (!occurrence) {
    return (
      <PageShell>
        <p className="text-sm font-semibold">Ocorrência não encontrada.</p>
        <Link
          href="/portal"
          className="mt-3 inline-block text-sm text-primary hover:underline"
        >
          Voltar à lista
        </Link>
      </PageShell>
    );
  }

  return (
    <PortalOccurrenceDetailContent
      occurrence={occurrence}
      currentActorId={resident.id}
    />
  );
}
