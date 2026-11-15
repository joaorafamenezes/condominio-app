import { AppHeader } from "@/components/app-header";
import { requireResident } from "@/lib/session/resident";
import { logoutResidentAction } from "../_actions/logout";

export const instant = false;

const navItems = [
  { href: "/portal", label: "Ocorrências" },
  { href: "/portal/ocorrencias/nova", label: "Nova Ocorrência" },
];

export default async function PortalAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const resident = await requireResident();

  return (
    <div className="flex min-h-full flex-col">
      <AppHeader
        navItems={navItems}
        userLabel={resident.full_name}
        userHint={resident.unit}
        logoutAction={logoutResidentAction}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
