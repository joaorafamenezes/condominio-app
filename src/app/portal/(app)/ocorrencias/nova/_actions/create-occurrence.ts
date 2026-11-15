"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireResident } from "@/lib/session/resident";
import { createAdminClient } from "@/lib/supabase/admin";
import { OCCURRENCE_CATEGORIES } from "@/lib/constants/categories";

const categoryValues = OCCURRENCE_CATEGORIES.map((c) => c.value) as [
  string,
  ...string[],
];

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(120, "O título deve ter no máximo 120 caracteres."),
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição.")
    .max(2000, "A descrição deve ter no máximo 2000 caracteres."),
  category: z.enum(categoryValues, { message: "Selecione uma categoria." }),
  location: z
    .string()
    .trim()
    .min(1, "Informe o local.")
    .max(120, "O local deve ter no máximo 120 caracteres."),
});

export type CreateOccurrenceResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createOccurrenceAction(
  formData: FormData
): Promise<CreateOccurrenceResult> {
  const resident = await requireResident();

  const raw = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? ""),
    location: String(formData.get("location") ?? ""),
  };

  const validation = schema.safeParse(raw);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const photo = formData.get("photo");
  let photoPath: string | null = null;
  const admin = createAdminClient();

  if (photo instanceof File && photo.size > 0) {
    if (!photo.type.startsWith("image/")) {
      return {
        success: false,
        message: "A foto precisa ser uma imagem.",
        errors: { photo: ["A foto precisa ser uma imagem."] },
      };
    }

    const ext = photo.name.split(".").pop() || "jpg";
    photoPath = `${resident.id}/${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await photo.arrayBuffer());
    const { error: uploadError } = await admin.storage
      .from("occurrence-photos")
      .upload(photoPath, buffer, {
        contentType: photo.type,
        upsert: false,
      });

    if (uploadError) {
      return {
        success: false,
        message:
          "Não foi possível salvar a foto. A ocorrência não foi registrada.",
      };
    }
  }

  const { data, error } = await admin
    .from("occurrences")
    .insert({
      title: validation.data.title,
      description: validation.data.description,
      category: validation.data.category,
      location: validation.data.location,
      photo_path: photoPath,
      status: "aberto",
      author_resident_id: resident.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (photoPath) {
      await admin.storage.from("occurrence-photos").remove([photoPath]);
    }
    return {
      success: false,
      message: "Não foi possível registrar a ocorrência.",
    };
  }

  await admin.from("status_history").insert({
    occurrence_id: data.id,
    status: "aberto",
    actor_type: "resident",
    actor_resident_id: resident.id,
  });

  redirect(`/portal/ocorrencias/${data.id}`);
}
