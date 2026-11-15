"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/session/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPostgresMessage } from "@/lib/errors";
import {
  emailSchema,
  fullNameSchema,
  normalizeEmail,
  phoneSchema,
  unitSchema,
} from "@/lib/validations/common";

const residentSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  unit: unitSchema,
  phone: phoneSchema,
});

export type ResidentActionResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createResidentAction(
  input: z.infer<typeof residentSchema>
): Promise<ResidentActionResult> {
  await requireStaff();
  const validation = residentSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("residents").insert({
    full_name: validation.data.fullName.trim(),
    email: normalizeEmail(validation.data.email),
    unit: validation.data.unit.trim(),
    phone: validation.data.phone.trim(),
    is_active: true,
  });

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ?? "Não foi possível cadastrar o morador.",
    };
  }

  revalidatePath("/dashboard/moradores");
  return { success: true, message: "Morador cadastrado." };
}

export async function updateResidentAction(
  id: string,
  input: z.infer<typeof residentSchema>
): Promise<ResidentActionResult> {
  await requireStaff();
  const validation = residentSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("residents")
    .update({
      full_name: validation.data.fullName.trim(),
      email: normalizeEmail(validation.data.email),
      unit: validation.data.unit.trim(),
      phone: validation.data.phone.trim(),
    })
    .eq("id", id);

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ?? "Não foi possível atualizar o morador.",
    };
  }

  revalidatePath("/dashboard/moradores");
  return { success: true, message: "Morador atualizado." };
}

export async function setResidentActiveAction(
  id: string,
  isActive: boolean
): Promise<ResidentActionResult> {
  await requireStaff();
  const admin = createAdminClient();
  const { error } = await admin
    .from("residents")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ?? "Não foi possível alterar a situação.",
    };
  }

  revalidatePath("/dashboard/moradores");
  return {
    success: true,
    message: isActive ? "Morador reativado." : "Morador desativado.",
  };
}
