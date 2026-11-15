export const OCCURRENCE_STATUSES = [
  {
    value: "aberto",
    label: "Aberto",
    bgClass: "bg-status-aberto-bg text-status-aberto-fg",
    dotClass: "bg-status-aberto-dot",
  },
  {
    value: "em_analise",
    label: "Em Análise",
    bgClass: "bg-status-em-analise-bg text-status-em-analise-fg",
    dotClass: "bg-status-em-analise-dot",
  },
  {
    value: "em_execucao",
    label: "Em Execução",
    bgClass: "bg-status-em-execucao-bg text-status-em-execucao-fg",
    dotClass: "bg-status-em-execucao-dot",
  },
  {
    value: "resolvido",
    label: "Resolvido",
    bgClass: "bg-status-resolvido-bg text-status-resolvido-fg",
    dotClass: "bg-status-resolvido-dot",
  },
  {
    value: "cancelado",
    label: "Cancelado",
    bgClass: "bg-status-cancelado-bg text-status-cancelado-fg",
    dotClass: "bg-status-cancelado-dot",
  },
] as const;

export type OccurrenceStatus = (typeof OCCURRENCE_STATUSES)[number]["value"];

export const OPEN_STATUSES: OccurrenceStatus[] = [
  "aberto",
  "em_analise",
  "em_execucao",
];

export const CLOSED_STATUSES: OccurrenceStatus[] = ["resolvido", "cancelado"];

export function isClosedStatus(status: string): boolean {
  return CLOSED_STATUSES.includes(status as OccurrenceStatus);
}

export function getStatusMeta(value: string) {
  return OCCURRENCE_STATUSES.find((s) => s.value === value);
}

export function getStatusLabel(value: string): string {
  return getStatusMeta(value)?.label ?? value;
}
