import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Resident } from "@/lib/types/database";

export const RESIDENT_COOKIE = "condoresolve_resident_session";

type ResidentTokenPayload = {
  residentId: string;
};

function getSecret() {
  const secret = process.env.RESIDENT_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("RESIDENT_SESSION_SECRET must be at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createResidentSessionToken(residentId: string) {
  return new SignJWT({ residentId } satisfies ResidentTokenPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function verifyResidentSessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const residentId = payload.residentId;
    if (typeof residentId !== "string") {
      return null;
    }
    return { residentId };
  } catch {
    return null;
  }
}

export async function setResidentSessionCookie(residentId: string) {
  const token = await createResidentSessionToken(residentId);
  const cookieStore = await cookies();
  cookieStore.set(RESIDENT_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearResidentSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(RESIDENT_COOKIE);
}

export async function getResidentSession(): Promise<Resident | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(RESIDENT_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const payload = await verifyResidentSessionToken(token);
  if (!payload) {
    return null;
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("residents")
    .select("*")
    .eq("id", payload.residentId)
    .maybeSingle();

  return (data as Resident | null) ?? null;
}

export async function requireResident(): Promise<Resident> {
  const resident = await getResidentSession();

  if (!resident) {
    redirect("/portal/entrar");
  }

  if (!resident.is_active) {
    await clearResidentSessionCookie();
    redirect("/portal/entrar?erro=desativado");
  }

  return resident;
}
