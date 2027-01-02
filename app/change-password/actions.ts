"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

export type ChangePasswordErrorCode =
  | "required"
  | "too_short"
  | "mismatch"
  | "same_as_current"
  | "wrong_current"
  | "update_failed";

export type ChangePasswordState = {
  error?: ChangePasswordErrorCode;
  success?: boolean;
};

export async function changePassword(
  _previous: ChangePasswordState,
  form: FormData,
): Promise<ChangePasswordState> {
  const currentPassword = String(form.get("currentPassword") ?? "");
  const newPassword = String(form.get("newPassword") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user || !user.email) {
    redirect("/login");
  }

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "required" };
  }
  if (newPassword.length < 8) {
    return { error: "too_short" };
  }
  if (newPassword !== confirmPassword) {
    return { error: "mismatch" };
  }
  if (newPassword === currentPassword) {
    return { error: "same_as_current" };
  }

  const { error: signInError } = await db.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });
  if (signInError) {
    return { error: "wrong_current" };
  }

  const { error: updateError } = await db.auth.updateUser({
    password: newPassword,
  });
  if (updateError) {
    return { error: "update_failed" };
  }

  return { success: true };
}
