"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

export async function requestPasswordReset(form: FormData) {
  const email = String(form.get("email") ?? "").trim();
  if (!email) {
    redirect("/forgot-password?error=" + encodeURIComponent("Enter your email address."));
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const redirectTo = `${proto}://${host}/auth/callback?next=/reset-password`;

  const db = await supabaseServer();
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) {
    redirect("/forgot-password?error=" + encodeURIComponent(error.message));
  }
  redirect("/forgot-password?sent=1");
}
