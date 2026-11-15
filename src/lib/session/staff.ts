import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Staff } from "@/lib/types/database";

export type StaffSession = {
  userId: string;
  staff: Staff;
};

export async function getStaffSession(): Promise<StaffSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const admin = createAdminClient();
  const { data: staff } = await admin
    .from("staff")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!staff) {
    return null;
  }

  return {
    userId: user.id,
    staff: staff as Staff,
  };
}

export async function requireStaff(): Promise<StaffSession> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/equipe/entrar");
  }

  const admin = createAdminClient();
  const { data: staff } = await admin
    .from("staff")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!staff) {
    await supabase.auth.signOut();
    redirect("/equipe/entrar");
  }

  if (!staff.is_active) {
    await supabase.auth.signOut();
    redirect("/equipe/entrar?erro=desativado");
  }

  return {
    userId: user.id,
    staff: staff as Staff,
  };
}
