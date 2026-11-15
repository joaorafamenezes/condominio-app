import { AppHeader } from "@/components/app-header";
import { requireStaff } from "@/lib/session/staff";
import { logoutStaffAction } from "./_actions/logout";

export const instant = false;

const navItems = [
  { href: "/dashboard/ocorrencias", label: "Ocorrências" },
  { href: "/dashboard/moradores", label: "Moradores" },
  { href: "/dashboard/equipe", label: "Equipe" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireStaff();

  return (
    <div className="flex min-h-full flex-col">
      <AppHeader
        navItems={navItems}
        userLabel={session.staff.full_name}
        userHint="Equipe"
        logoutAction={logoutStaffAction}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
