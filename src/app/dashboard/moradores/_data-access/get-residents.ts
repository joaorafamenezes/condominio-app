import { requireStaff } from "@/lib/session/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Resident } from "@/lib/types/database";

export async function getResidents(): Promise<Resident[]> {
  await requireStaff();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("residents")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Resident[];
}

export async function getResidentById(id: string): Promise<Resident | null> {
  await requireStaff();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("residents")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as Resident | null) ?? null;
}
