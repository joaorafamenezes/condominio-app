import { requireStaff } from "@/lib/session/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Staff } from "@/lib/types/database";

export async function getStaffList(): Promise<Staff[]> {
  await requireStaff();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("staff")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Staff[];
}
