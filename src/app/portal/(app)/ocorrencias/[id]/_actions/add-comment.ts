"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireResident } from "@/lib/session/resident";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPostgresMessage } from "@/lib/errors";
import { isClosedStatus } from "@/lib/constants/statuses";

const schema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Escreva um comentário antes de enviar.")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres."),
});

export type CommentActionResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function addResidentCommentAction(
  occurrenceId: string,
  input: z.infer<typeof schema>
): Promise<CommentActionResult> {
  const resident = await requireResident();
  const validation = schema.safeParse(input);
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
    author_type: "resident",
    author_resident_id: resident.id,
  });

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ?? "Não foi possível publicar o comentário.",
    };
  }

  revalidatePath(`/portal/ocorrencias/${occurrenceId}`);
  revalidatePath("/portal");
  return { success: true };
}
