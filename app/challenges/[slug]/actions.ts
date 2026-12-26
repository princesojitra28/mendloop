"use server";
import { supabaseAdmin } from "@/lib/admin";
import { supabaseServer } from "@/lib/supabase";

export async function saveFile(attemptId: string, path: string, content: string): Promise<string | null> {
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  if (!user) return "Please log in again.";
  if (typeof path !== "string" || typeof content !== "string" || content.length > 100_000) return "File is too large.";

  const db = supabaseAdmin();
  const { data: attempt } = await db.from("attempts").select("challenge_id")
    .eq("id", attemptId).eq("user_id", user.id).maybeSingle();
  if (!attempt) return "Attempt not found.";

  // The server decides what is writable. It never trusts the browser.
  if (!/^scratch\/[\w-]{1,40}\.js$/.test(path)) {
    const { data: file } = await db.from("challenge_files").select("is_locked")
      .eq("challenge_id", attempt.challenge_id).eq("path", path).maybeSingle();
    if (!file || file.is_locked) return `${path} is read-only.`;
  }
  const { error } = await db.from("attempt_files")
    .upsert({ attempt_id: attemptId, path, content, updated_at: new Date().toISOString() });
  return error ? error.message : null;
}

export async function newAttempt(attemptId: string) {
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  const db = supabaseAdmin();
  const { data: old } = await db.from("attempts").select("challenge_id,expires_at,challenges(time_limit_min)")
    .eq("id", attemptId).eq("user_id", user?.id ?? "").maybeSingle();
  // Only after time is up, so the timer and tutor limit cannot be reset early.
  if (!old || Date.parse(old.expires_at) > Date.now()) return;
  const { time_limit_min } = old.challenges as unknown as { time_limit_min: number };
  await db.from("attempts").insert({ user_id: user!.id, challenge_id: old.challenge_id,
    expires_at: new Date(Date.now() + time_limit_min * 60_000).toISOString() });
}
