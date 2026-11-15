import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { RESIDENT_COOKIE } from "@/lib/session/resident";

async function hasResidentCookie(request: NextRequest) {
  const token = request.cookies.get(RESIDENT_COOKIE)?.value;
  if (!token) {
    return false;
  }

  const secret = process.env.RESIDENT_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return false;
  }

  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;

  let hasStaffSession = false;

  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: isActiveStaff } = await supabase.rpc("is_active_staff");
      hasStaffSession = isActiveStaff === true;

      // Auth cookie without active staff row causes redirect loops.
      if (!hasStaffSession) {
        await supabase.auth.signOut();
      }
    }
  }

  if (path.startsWith("/dashboard")) {
    if (!hasStaffSession) {
      return NextResponse.redirect(new URL("/equipe/entrar", request.url));
    }
    return response;
  }

  if (path.startsWith("/portal") && path !== "/portal/entrar") {
    const residentOk = await hasResidentCookie(request);
    if (!residentOk) {
      return NextResponse.redirect(new URL("/portal/entrar", request.url));
    }
  }

  if (path === "/equipe/entrar" && hasStaffSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/portal/:path*", "/equipe/entrar"],
};
