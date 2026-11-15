"use server";

import { revalidatePath } from "next/cache";
import { requireResident } from "@/lib/session/resident";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPostgresMessage } from "@/lib/errors";
import { isClosedStatus } from "@/lib/constants/statuses";
import { canDeleteComment } from "@/lib/occurrences/can-delete-comment";
import type { Comment } from "@/lib/types/database";

export type DeleteCommentResult = {
  success: boolean;
  message?: string;
};

export async function deleteResidentCommentAction(
  occurrenceId: string,
  commentId: string
): Promise<DeleteCommentResult> {
  const resident = await requireResident();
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
      audience: "portal",
      currentActorId: resident.id,
      occurrenceClosed: false,
    })
  ) {
    return {
      success: false,
      message: "Você só pode excluir os próprios comentários.",
    };
  }

  const { error } = await admin
    .from("comments")
    .update({
      body: null,
      deleted_at: new Date().toISOString(),
      deleted_by: "autor",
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

  revalidatePath(`/portal/ocorrencias/${occurrenceId}`);
  revalidatePath("/portal");
  return { success: true };
}
