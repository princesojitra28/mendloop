"use server";
import { supabaseAdmin } from "@/lib/admin";
import { addSnapshot, currentCode, type Code, type Reason } from "@/lib/snapshots";
import { supabaseServer } from "@/lib/supabase";

export type Entry = { id: string; reason: Reason; created_at: string; results: { passed: number; total: number } | null };

async function owned(attemptId: string) {
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  const db = supabaseAdmin();
  const { data } = await db.from("attempts").select("challenge_id")
    .eq("id", attemptId).eq("user_id", user?.id ?? "").maybeSingle();
  if (!data) throw new Error("Attempt not found.");
  return { db, challengeId: data.challenge_id as string };
}

export async function takeSnapshot(attemptId: string) {
  const { db, challengeId } = await owned(attemptId);
  await addSnapshot(db, attemptId, await currentCode(db, attemptId, challengeId), "pause");
}

export async function listSnapshots(attemptId: string): Promise<Entry[]> {
  const { db } = await owned(attemptId);
  const { data, error } = await db.from("snapshots").select("id,reason,created_at,results")
    .eq("attempt_id", attemptId).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  return data as Entry[];
}

export async function getSnapshot(attemptId: string, id: string): Promise<{ then: Code; now: Code }> {
  const { db, challengeId } = await owned(attemptId);
  const { data } = await db.from("snapshots").select("files").eq("id", id).eq("attempt_id", attemptId).single();
  if (!data) throw new Error("Snapshot not found.");
  return { then: data.files as Code, now: await currentCode(db, attemptId, challengeId) };
}

export async function restoreSnapshot(attemptId: string, id: string) {
  const { db, challengeId } = await owned(attemptId);
  const { then, now } = await getSnapshot(attemptId, id);
  // Keep the current code first, so nothing is lost.
  await addSnapshot(db, attemptId, await currentCode(db, attemptId, challengeId), "restore");
  const rows = Object.entries(then)
    .filter(([path]) => path in now || path.startsWith("scratch/"))
    .map(([path, content]) => ({ attempt_id: attemptId, path, content, updated_at: new Date().toISOString() }));
  const { error } = await db.from("attempt_files").upsert(rows);
  if (error) throw new Error(error.message);
}
