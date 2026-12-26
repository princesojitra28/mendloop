import type { SupabaseClient } from "@supabase/supabase-js";

export type Code = Record<string, string>;
export type Reason = "pause" | "run" | "submit" | "restore";
const same = (a: Code, b: Code) =>
  Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);

// Every file the student can write, with their latest saved changes.
export async function currentCode(db: SupabaseClient, attemptId: string, challengeId: string): Promise<Code> {
  const [original, saved] = await Promise.all([
    db.from("challenge_files").select("path,content,is_locked").eq("challenge_id", challengeId),
    db.from("attempt_files").select("path,content").eq("attempt_id", attemptId),
  ]);
  if (original.error || saved.error) throw new Error("Could not read your code.");
  const code: Code = {};
  const locked = new Set<string>();
  original.data.forEach((f) => (f.is_locked ? locked.add(f.path) : (code[f.path] = f.content)));
  saved.data.forEach((f) => { if (!locked.has(f.path)) code[f.path] = f.content; });
  return code;
}

export async function addSnapshot(db: SupabaseClient, attemptId: string, files: Code, reason: Reason,
  results: { passed: number; total: number; rows?: unknown[] } | null = null) {
  if (reason === "pause") {
    const { data } = await db.from("snapshots").select("files").eq("attempt_id", attemptId)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (data && same(data.files as Code, files)) return; // nothing changed
  }
  const { error } = await db.from("snapshots").insert({ attempt_id: attemptId, files, reason, results });
  if (error) throw new Error(`Could not save history: ${error.message}`);
}
