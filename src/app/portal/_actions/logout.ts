"use server";

import { redirect } from "next/navigation";
import { clearResidentSessionCookie } from "@/lib/session/resident";

export async function logoutResidentAction() {
  await clearResidentSessionCookie();
  redirect("/");
}
