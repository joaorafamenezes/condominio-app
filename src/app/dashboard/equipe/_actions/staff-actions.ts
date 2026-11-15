"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/session/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getPostgresMessage } from "@/lib/errors";
import {
  emailSchema,
  fullNameSchema,
  normalizeEmail,
  passwordSchema,
} from "@/lib/validations/common";

export type StaffActionResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

const createSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Informe a senha atual."),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirme a nova senha."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As senhas novas precisam ser iguais.",
    path: ["confirmPassword"],
  });

export async function createStaffAction(
  input: z.infer<typeof createSchema>
): Promise<StaffActionResult> {
  await requireStaff();
  const validation = createSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const email = normalizeEmail(validation.data.email);
  const admin = createAdminClient();

  const { data: created, error: authError } = await admin.auth.admin.createUser(
    {
      email,
      password: validation.data.password,
      email_confirm: true,
      user_metadata: { full_name: validation.data.fullName.trim() },
    }
  );

  if (authError || !created.user) {
    const message = authError?.message?.toLowerCase().includes("already")
      ? "Já existe um funcionário com este e-mail."
      : (authError?.message ?? "Não foi possível criar o funcionário.");
    return { success: false, message };
  }

  const { error } = await admin.from("staff").insert({
    auth_user_id: created.user.id,
    full_name: validation.data.fullName.trim(),
    email,
    is_active: true,
  });

  if (error) {
    await admin.auth.admin.deleteUser(created.user.id);
    return {
      success: false,
      message:
        getPostgresMessage(error) ??
        "Não foi possível cadastrar o funcionário.",
    };
  }

  revalidatePath("/dashboard/equipe");
  return { success: true, message: "Funcionário cadastrado." };
}

export async function setStaffActiveAction(
  id: string,
  isActive: boolean
): Promise<StaffActionResult> {
  await requireStaff();
  const admin = createAdminClient();
  const { error } = await admin
    .from("staff")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    return {
      success: false,
      message:
        getPostgresMessage(error) ??
        "Não foi possível alterar a situação do funcionário.",
    };
  }

  revalidatePath("/dashboard/equipe");
  return {
    success: true,
    message: isActive ? "Funcionário reativado." : "Funcionário desativado.",
  };
}

export async function changeOwnPasswordAction(
  input: z.infer<typeof changePasswordSchema>
): Promise<StaffActionResult> {
  const session = await requireStaff();
  const validation = changePasswordSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: session.staff.email,
    password: validation.data.currentPassword,
  });

  if (signInError) {
    return { success: false, message: "A senha atual não confere." };
  }

  const { error } = await supabase.auth.updateUser({
    password: validation.data.newPassword,
  });

  if (error) {
    return {
      success: false,
      message: error.message || "Não foi possível trocar a senha.",
    };
  }

  return { success: true, message: "Senha atualizada." };
}
