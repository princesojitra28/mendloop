import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/safeRedirect";

const isAdminPath = (path: string) => path === "/admin" || path.startsWith("/admin/");

export async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/") return NextResponse.next();
  req.headers.set("x-mendloop-path", req.nextUrl.pathname);

  let res = NextResponse.next({ request: req });
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    if (
      req.nextUrl.pathname === "/login" ||
      req.nextUrl.pathname === "/signup" ||
      req.nextUrl.pathname === "/privacy" ||
      req.nextUrl.pathname === "/forgot-password" ||
      req.nextUrl.pathname === "/reset-password" ||
      req.nextUrl.pathname === "/auth/callback" ||
      req.nextUrl.pathname === "/auth/confirmed"
    ) {
      return res;
    }
    const login = new URL("/login", req.url);
    if (isAdminPath(req.nextUrl.pathname)) {
      const next = safeRedirectPath(`${req.nextUrl.pathname}${req.nextUrl.search}`);
      if (next) login.searchParams.set("next", next);
    }
    return NextResponse.redirect(login);
  }
  if (isAdminPath(req.nextUrl.pathname)) {
    const { data } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (data?.role !== "admin") return NextResponse.redirect(new URL("/challenges", req.url));
  }
  return res;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[^/]+$).*)"],
};