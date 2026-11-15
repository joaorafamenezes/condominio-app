import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-border bg-card shadow-elevation-1">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center px-4 md:px-8">
          <div>
            <div className="text-lg font-bold text-foreground">
              CondoResolve
            </div>
            <div className="text-xs text-muted-foreground">
              Gestão Condominial
            </div>
          </div>
        </div>
      </header>

      <PageShell className="flex flex-1 flex-col items-center justify-center">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-[28px]">
            Como deseja entrar?
          </h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            Escolha a porta do morador ou da equipe do condomínio.
          </p>
        </div>

        <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
          <Card className="rounded-lg border-border shadow-elevation-1">
            <CardHeader>
              <CardTitle>Portal do morador</CardTitle>
              <CardDescription>
                Entre com o e-mail cadastrado pela administração para abrir e
                acompanhar ocorrências.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/portal/entrar">Entrar como morador</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-lg border-border shadow-elevation-1">
            <CardHeader>
              <CardTitle>Dashboard da equipe</CardTitle>
              <CardDescription>
                Acesso com e-mail e senha para cadastrar pessoas e operar as
                ocorrências.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/equipe/entrar">Entrar como equipe</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </PageShell>
    </main>
  );
}
