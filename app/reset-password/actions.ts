"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

export async function updatePassword(form: FormData) {
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirmPassword") ?? "");

  if (password.length < 8) {
    redirect("/reset-password?error=" + encodeURIComponent("Password must be at least 8 characters."));
  }
  if (password !== confirm) {
    redirect("/reset-password?error=" + encodeURIComponent("Passwords do not match."));
  }

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    redirect("/login?message=" + encodeURIComponent("Please request a new password reset link."));
  }

  const { error } = await db.auth.updateUser({ password });
  if (error) {
    redirect("/reset-password?error=" + encodeURIComponent(error.message));
  }

  redirect("/reset-password?done=1");
}
