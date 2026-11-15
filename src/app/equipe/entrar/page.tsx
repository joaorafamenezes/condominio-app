import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { StaffLoginForm } from "./_components/login-form";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ erro?: string }>;
};

export default async function StaffLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialError =
    params.erro === "desativado"
      ? "Esta conta de funcionário está desativada."
      : undefined;

  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-border bg-card shadow-elevation-1">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-8">
          <Link href="/">
            <div className="text-lg font-bold">CondoResolve</div>
            <div className="text-xs text-muted-foreground">
              Gestão Condominial
            </div>
          </Link>
        </div>
      </header>
      <PageShell className="flex flex-1 items-center justify-center">
        <StaffLoginForm initialError={initialError} />
      </PageShell>
    </main>
  );
}
