"use server";
import { supabaseAdmin } from "@/lib/admin";
import { sandbox } from "@/lib/runner";
import { addSnapshot } from "@/lib/snapshots";
import { supabaseServer } from "@/lib/supabase";

export type Row = { name: string; passed: boolean; error: string; expected?: string; actual?: string };
export type Report = { error?: string; title?: string; rows?: Row[]; output?: string };
const busy = new Set<string>();

async function execute(attemptId: string, mode: "check" | "submit" | "scratch", run?: string): Promise<Report> {
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  if (!user) return { error: "Please log in again." };
  if (busy.has(user.id)) return { error: "Your last run is still working." };
  busy.add(user.id);
  try {
    const db = supabaseAdmin();
    const { data: attempt } = await db.from("attempts").select("challenge_id,started_at,expires_at")
      .eq("id", attemptId).eq("user_id", user.id).maybeSingle();
    if (!attempt) return { error: "Attempt not found." };
    if (Date.now() > Date.parse(attempt.expires_at) + 15_000) return { error: "Time is up." };

    const [original, saved, tests] = await Promise.all([
      db.from("challenge_files").select("path,content,is_locked").eq("challenge_id", attempt.challenge_id),
      db.from("attempt_files").select("path,content").eq("attempt_id", attemptId),
      db.from("tests").select("name,code,is_hidden").eq("challenge_id", attempt.challenge_id).order("is_hidden").order("name"),
    ]);
    if (original.error || saved.error || tests.error) return { error: "Could not load the challenge." };

    // Locked files always come from the original challenge.
    const files: Record<string, string> = {};
    const locked = new Set<string>();
    original.data.forEach((f) => { files[f.path] = f.content; if (f.is_locked) locked.add(f.path); });
    saved.data.forEach((f) => { if (!locked.has(f.path)) files[f.path] = f.content; });

    if (mode === "scratch") {
      if (!run?.startsWith("scratch/") || !(run in files)) return { error: "Write something in the file first." };
      const { output } = await sandbox<{ output: string }>({ files, run });
      return { title: `Output of ${run}`, output: output || "(no output)" };
    }

    const chosen = tests.data.filter((t) => mode === "submit" || !t.is_hidden);
    if (!chosen.length) return { error: "This challenge has no tests yet." };
    const scored = Object.fromEntries(Object.entries(files).filter(([p]) => !p.startsWith("scratch/")));
    const { results } = await sandbox<{ results: Omit<Row, "name">[] }>({ files: scored, tests: chosen.map((t) => t.code) });

    let hidden = 0;
    // Hidden tests never reveal their name or error message.
    const rows = chosen.map((t, i) => t.is_hidden
      ? { name: `Hidden test ${++hidden}`, passed: results[i].passed, error: "" }
      : { name: t.name, passed: results[i].passed, error: results[i].error,
          ...(results[i].expected !== undefined ? { expected: results[i].expected } : {}),
          ...(results[i].actual !== undefined ? { actual: results[i].actual } : {}) });
    const passed = rows.filter((r) => r.passed).length;
    const writable = Object.fromEntries(Object.entries(files).filter(([p]) => !locked.has(p)));
    const storedRows = rows.map(({ name, passed, error }) => ({ name, passed, error }));
    await addSnapshot(db, attemptId, writable, mode === "check" ? "run" : "submit",
      { passed, total: rows.length, rows: storedRows.filter((_, i) => !chosen[i].is_hidden) });
    if (mode === "check") return { title: `${passed} of ${rows.length} visible tests passed`, rows };

    const score = Math.round((passed / rows.length) * 100);
    const solved = passed === rows.length;
    const { error } = await db.from("submissions").insert({
      attempt_id: attemptId, score, solved, files: scored, results: storedRows,
      seconds_taken: Math.round((Date.now() - Date.parse(attempt.started_at)) / 1000),
    });
    if (error) return { error: `Could not save the submission: ${error.message}` };
    return { title: `Submitted. Score ${score}. ${solved ? "Solved!" : "Not solved yet."}`, rows };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  } finally {
    busy.delete(user.id);
  }
}

export const runChecks = async (id: string) => execute(id, "check");
export const submitAttempt = async (id: string) => execute(id, "submit");
export const runScratch = async (id: string, path: string) => execute(id, "scratch", path);
