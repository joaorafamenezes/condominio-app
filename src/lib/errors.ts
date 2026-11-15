export function getPostgresMessage(error: unknown): string | null {
  if (!error || typeof error !== "object") {
    return null;
  }

  const message =
    "message" in error && typeof error.message === "string"
      ? error.message
      : null;

  if (!message) {
    return null;
  }

  const known = [
    "Já existe um morador com este e-mail.",
    "Este e-mail já pertence a um funcionário.",
    "Já existe um funcionário com este e-mail.",
    "Este e-mail já pertence a um morador.",
    "É preciso manter pelo menos um funcionário ativo.",
    "Ocorrência encerrada não recebe comentários.",
    "Ocorrência encerrada não muda de status.",
    "Ocorrência não encontrada.",
    "Comentário publicado não pode ser editado nem apagado.",
    "Ocorrência encerrada não permite excluir comentários.",
  ];

  return known.find((item) => message.includes(item)) ?? null;
}
