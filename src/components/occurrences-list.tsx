"use client";

import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { OccurrenceCard } from "@/components/occurrence-card";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OCCURRENCE_CATEGORIES } from "@/lib/constants/categories";
import { OCCURRENCE_STATUSES } from "@/lib/constants/statuses";
import type { OccurrenceListItem } from "@/lib/occurrences/queries";
import { cn } from "@/lib/utils";

type OccurrencesListProps = {
  audience: "portal" | "dashboard";
  items: OccurrenceListItem[];
  total: number;
  page: number;
  pageSize: number;
  statusCounts: Record<string, number>;
  currentResidentId?: string;
  contextLabel: string;
  contextHint: string;
  breadcrumbs: string;
};

export function OccurrencesList({
  audience,
  items,
  total,
  page,
  pageSize,
  statusCounts,
  currentResidentId,
  contextLabel,
  contextHint,
  breadcrumbs,
}: OccurrencesListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "todos";
  const category = searchParams.get("categoria") ?? "todas";

  function updateParams(
    next: Record<string, string>,
    options?: { resetPage?: boolean }
  ) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (!value || value === "todos" || value === "todas") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    if (options?.resetPage) {
      params.delete("page");
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  const hasFilters = status !== "todos" || category !== "todas";
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const detailBase =
    audience === "portal" ? "/portal/ocorrencias" : "/dashboard/ocorrencias";

  return (
    <PageShell>
      <p className="text-sm text-muted-foreground">{breadcrumbs}</p>
      <p className="mt-2 text-sm font-semibold text-foreground">
        {contextLabel}
        <span className="font-normal text-muted-foreground">
          {" "}
          · {contextHint}
        </span>
      </p>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ocorrências</h1>
          <p className="mt-1 text-muted-foreground">
            Acompanhe os relatos do condomínio, da mais recente para a mais
            antiga.
          </p>
        </div>
        {audience === "portal" ? (
          <Button asChild>
            <Link href="/portal/ocorrencias/nova">Nova Ocorrência</Link>
          </Button>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              updateParams({ status: "todos" }, { resetPage: true })
            }
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold",
              status === "todos"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground"
            )}
          >
            Todos ({statusCounts.todos ?? 0})
          </button>
          {OCCURRENCE_STATUSES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                updateParams({ status: item.value }, { resetPage: true })
              }
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold",
                status === item.value
                  ? cn("border-transparent", item.bgClass)
                  : "border-border bg-card text-muted-foreground"
              )}
            >
              {item.label} ({statusCounts[item.value] ?? 0})
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Select
            value={category}
            onValueChange={(value) =>
              updateParams({ categoria: value }, { resetPage: true })
            }
          >
            <SelectTrigger className="w-full sm:w-[240px]">
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="todas">Todas as categorias</SelectItem>
                {OCCURRENCE_CATEGORIES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">Mais recentes</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {items.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground shadow-elevation-1">
            {hasFilters ? (
              <div className="flex flex-col gap-3">
                <p>Nenhuma ocorrência com esses filtros.</p>
                <Button
                  variant="outline"
                  className="w-fit"
                  onClick={() => {
                    router.push(pathname);
                  }}
                >
                  Limpar filtros
                </Button>
              </div>
            ) : audience === "portal" ? (
              <div className="flex flex-col gap-3">
                <p>Nenhuma ocorrência ainda.</p>
                <Button asChild className="w-fit">
                  <Link href="/portal/ocorrencias/nova">Abrir a primeira</Link>
                </Button>
              </div>
            ) : (
              <p>
                Nenhuma ocorrência ainda. As ocorrências aparecem quando um
                morador abre um registro no portal.
              </p>
            )}
          </div>
        ) : (
          items.map((item) => (
            <OccurrenceCard
              key={item.id}
              item={item}
              href={`${detailBase}/${item.id}`}
              currentResidentId={currentResidentId}
            />
          ))
        )}
      </div>

      {total > pageSize ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {from}–{to} de {total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => updateParams({ page: String(page - 1) })}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: String(page + 1) })}
            >
              Próxima
            </Button>
          </div>
        </div>
      ) : total > 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Mostrando {from}–{to} de {total}
        </p>
      ) : null}
    </PageShell>
  );
}
