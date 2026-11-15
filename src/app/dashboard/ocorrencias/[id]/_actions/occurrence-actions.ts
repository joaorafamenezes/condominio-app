"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/session/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPostgresMessage } from "@/lib/errors";
import {
  CLOSED_STATUSES,
  isClosedStatus,
  OCCURRENCE_STATUSES,
  type OccurrenceStatus,
} from "@/lib/constants/statuses";
import { canDeleteComment } from "@/lib/occurrences/can-delete-comment";
import type { Comment } from "@/lib/types/database";

const commentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Escreva um comentário antes de enviar.")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres."),
});

const statusValues = OCCURRENCE_STATUSES.map((s) => s.value) as [
  OccurrenceStatus,
  ...OccurrenceStatus[],
];

const statusSchema = z.object({
  status: z.enum(statusValues),
  comment: z
    .string()
    .trim()
    .min(1, "Explique a mudança de status com um comentário.")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres."),
});

export type OccurrenceActionResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function addStaffCommentAction(
  occurrenceId: string,
  input: z.infer<typeof commentSchema>
): Promise<OccurrenceActionResult> {
  const session = await requireStaff();
  const validation = commentSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const admin = createAdminClient();
  const { data: occurrence } = await admin
    .from("occurrences")
    .select("id, status")
    .eq("id", occurrenceId)
    .maybeSingle();

  if (!occurrence) {
    return { success: false, message: "Ocorrência não encontrada." };
  }

  if (isClosedStatus(occurrence.status)) {
    return {
      success: false,
      message: "Ocorrência encerrada não recebe comentários.",
    };
  }

  const { error } = await admin.from("comments").insert({
    occurrence_id: occurrenceId,
    body: validation.data.body,
    kind: "livre",
    author_type: "staff",
    author_staff_id: session.staff.id,
  });

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ?? "Não foi possível publicar o comentário.",
    };
  }

  revalidatePath(`/dashboard/ocorrencias/${occurrenceId}`);
  revalidatePath("/dashboard/ocorrencias");
  return { success: true };
}

export async function changeOccurrenceStatusAction(
  occurrenceId: string,
  input: z.infer<typeof statusSchema>
): Promise<OccurrenceActionResult> {
  const session = await requireStaff();
  const validation = statusSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const admin = createAdminClient();
  const { data: occurrence } = await admin
    .from("occurrences")
    .select("id, status")
    .eq("id", occurrenceId)
    .maybeSingle();

  if (!occurrence) {
    return { success: false, message: "Ocorrência não encontrada." };
  }

  if (isClosedStatus(occurrence.status)) {
    return {
      success: false,
      message: "Ocorrência encerrada não muda de status.",
    };
  }

  if (occurrence.status === validation.data.status) {
    return { success: false, message: "Escolha um status diferente do atual." };
  }

  // Comment must be inserted while the occurrence is still open.
  const { error: commentError } = await admin.from("comments").insert({
    occurrence_id: occurrenceId,
    body: validation.data.comment,
    kind: "mudanca_status",
    author_type: "staff",
    author_staff_id: session.staff.id,
  });

  if (commentError) {
    return {
      success: false,
      message:
        getPostgresMessage(commentError) ??
        "Não foi possível registrar o comentário da mudança.",
    };
  }

  const { error } = await admin
    .from("occurrences")
    .update({ status: validation.data.status })
    .eq("id", occurrenceId);

  if (error) {
    return {
      success: false,
      message: getPostgresMessage(error) ?? "Não foi possível mudar o status.",
    };
  }

  await admin.from("status_history").insert({
    occurrence_id: occurrenceId,
    status: validation.data.status,
    actor_type: "staff",
    actor_staff_id: session.staff.id,
  });

  revalidatePath(`/dashboard/ocorrencias/${occurrenceId}`);
  revalidatePath(`/portal/ocorrencias/${occurrenceId}`);
  revalidatePath("/dashboard/ocorrencias");
  revalidatePath("/portal");

  const closed = CLOSED_STATUSES.includes(validation.data.status);
  return {
    success: true,
    message: closed ? "Ocorrência encerrada." : "Status atualizado.",
  };
}

export async function deleteStaffCommentAction(
  occurrenceId: string,
  commentId: string
): Promise<OccurrenceActionResult> {
  const session = await requireStaff();
  const admin = createAdminClient();

  const { data: occurrence } = await admin
    .from("occurrences")
    .select("id, status")
    .eq("id", occurrenceId)
    .maybeSingle();

  if (!occurrence) {
    return { success: false, message: "Ocorrência não encontrada." };
  }

  if (isClosedStatus(occurrence.status)) {
    return {
      success: false,
      message: "Ocorrência encerrada não permite excluir comentários.",
    };
  }

  const { data: comment } = await admin
    .from("comments")
    .select("*")
    .eq("id", commentId)
    .eq("occurrence_id", occurrenceId)
    .maybeSingle();

  if (!comment) {
    return { success: false, message: "Comentário não encontrado." };
  }

  const typed = comment as Comment;

  if (typed.deleted_at) {
    return { success: false, message: "Este comentário já foi removido." };
  }

  if (typed.kind !== "livre") {
    return {
      success: false,
      message: "Comentário de mudança de status não pode ser excluído.",
    };
  }

  if (
    !canDeleteComment({
      comment: typed,
      audience: "dashboard",
      currentActorId: session.staff.id,
      occurrenceClosed: false,
    })
  ) {
    return {
      success: false,
      message: "Você não pode excluir este comentário.",
    };
  }

  const { error } = await admin
    .from("comments")
    .update({
      body: null,
      deleted_at: new Date().toISOString(),
      deleted_by: "equipe",
    })
    .eq("id", commentId)
    .eq("occurrence_id", occurrenceId)
    .is("deleted_at", null);

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ?? "Não foi possível excluir o comentário.",
    };
  }

  revalidatePath(`/dashboard/ocorrencias/${occurrenceId}`);
  revalidatePath(`/portal/ocorrencias/${occurrenceId}`);
  revalidatePath("/dashboard/ocorrencias");
  revalidatePath("/portal");
  return { success: true };
}
