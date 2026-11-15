"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { setResidentSessionCookie } from "@/lib/session/resident";
import { emailSchema, normalizeEmail } from "@/lib/validations/common";

const schema = z.object({
  email: emailSchema,
});

export type ResidentLoginResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function loginResidentAction(
  input: z.infer<typeof schema>
): Promise<ResidentLoginResult> {
  const validation = schema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  const email = normalizeEmail(validation.data.email);
  const admin = createAdminClient();
  const { data: residents } = await admin.from("residents").select("*");
  const resident = residents?.find(
    (row) => normalizeEmail(row.email) === email
  );

  if (!resident) {
    return {
      success: false,
      message: "Não encontramos um morador ativo com este e-mail.",
    };
  }

  if (!resident.is_active) {
    return {
      success: false,
      message: "Este morador está desativado. Fale com a administração.",
    };
  }

  await setResidentSessionCookie(resident.id);
  return { success: true };
}
