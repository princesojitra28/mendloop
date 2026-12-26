import "server-only";
import { supabaseServer } from "@/lib/supabase";

export async function isAdmin(): Promise<boolean> {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return false;

  const { data, error } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("Could not check admin role", error.message);
    return false;
  }
  return data?.role === "admin";
}
