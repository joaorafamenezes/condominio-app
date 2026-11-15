import { getResidents } from "./_data-access/get-residents";
import { ResidentsContent } from "./_components/content";

export const instant = false;

export default async function ResidentsPage() {
  const residents = await getResidents();
  return <ResidentsContent residents={residents} />;
}
