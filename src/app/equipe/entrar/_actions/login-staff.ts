"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailSchema, normalizeEmail } from "@/lib/validations/common";
import { z } from "zod";

const schema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha."),
});

export type StaffLoginResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function loginStaffAction(
  input: z.infer<typeof schema>
): Promise<StaffLoginResult> {
  const validation = schema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      errors: validation.error.flatten().fieldErrors,
    };
  }

  const email = normalizeEmail(validation.data.email);
  const { password } = validation.data;

  const admin = createAdminClient();
  const { data: staffList } = await admin
    .from("staff")
    .select("id, is_active, email");

  const staffRow =
    staffList?.find((row) => normalizeEmail(row.email) === email) ?? null;

  if (!staffRow) {
    return {
      success: false,
      message: "E-mail ou senha incorretos.",
    };
  }

  if (!staffRow.is_active) {
    return {
      success: false,
      message: "Esta conta de funcionário está desativada.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: staffRow.email,
    password,
  });

  if (error) {
    return {
      success: false,
      message: "E-mail ou senha incorretos.",
    };
  }

  return { success: true };
}
