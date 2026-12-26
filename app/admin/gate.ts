import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

export async function adminDb() {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await db.from("profiles").select("role").eq("id", user?.id ?? "").maybeSingle();
  if (data?.role !== "admin") redirect("/challenges");
  return db;
}
