export const OCCURRENCE_CATEGORIES = [
  { value: "manutencao", label: "Manutenção" },
  { value: "limpeza", label: "Limpeza" },
  { value: "barulho", label: "Barulho" },
  { value: "seguranca", label: "Segurança" },
  { value: "areas_comuns", label: "Áreas comuns" },
  { value: "outros", label: "Outros" },
] as const;

export type OccurrenceCategory =
  (typeof OCCURRENCE_CATEGORIES)[number]["value"];

export function getCategoryLabel(value: string): string {
  return OCCURRENCE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
