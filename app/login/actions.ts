"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { safeRedirectPath } from "@/lib/safeRedirect";

export async function authenticate(form: FormData) {
  const email = String(form.get("email"));
  const password = String(form.get("password"));
  const signup = form.get("intent") === "signup";
  const next = safeRedirectPath(String(form.get("next") ?? ""));
  const db = await supabaseServer();
  const { data, error } = signup
    ? await db.auth.signUp({ email, password })
    : await db.auth.signInWithPassword({ email, password });
  const nextParam = next ? `&next=${encodeURIComponent(next)}` : "";
  if (error) redirect(`/login?message=${encodeURIComponent(error.message)}${nextParam}`);
  if (!data.session) {
    redirect(`/login?message=${encodeURIComponent("Check your email to confirm your account, then log in.")}${nextParam}`);
  }
  redirect(next ?? "/challenges");
}

export async function logout() {
  const db = await supabaseServer();
  await db.auth.signOut();
  redirect("/login");
}
