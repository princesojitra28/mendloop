import { notFound, redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/admin";
import { supabaseServer } from "@/lib/supabase";
import Workspace, { type Files } from "./Workspace";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data: c } = await db.from("challenges").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (!c) notFound();

  const admin = supabaseAdmin();
  let { data: attempt, error } = await admin.from("attempts").select("id,expires_at")
    .eq("user_id", user.id).eq("challenge_id", c.id).order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (!attempt && !error) {
    ({ data: attempt, error } = await admin.from("attempts").insert({
      user_id: user.id, challenge_id: c.id,
      expires_at: new Date(Date.now() + c.time_limit_min * 60_000).toISOString(),
    }).select("id,expires_at").single());
  }
  if (!attempt) throw new Error(error?.message ?? "Could not start the attempt");

  const [original, saved] = await Promise.all([
    db.from("challenge_files").select("path,content,is_locked").eq("challenge_id", c.id).order("path"),
    db.from("attempt_files").select("path,content").eq("attempt_id", attempt.id),
  ]);
  const files: Files = {};
  original.data?.forEach((f) => (files[f.path] = { content: f.content, locked: f.is_locked }));
  saved.data?.forEach((f) => {
    if (!files[f.path]?.locked) files[f.path] = { content: f.content, locked: false };
  });
  files["scratch/playground.js"] ??= { content: "// Try ideas here. This does not affect your score.\n", locked: false };

  const { data: hints } = await admin.from("hints").select("body").eq("challenge_id", c.id).order("position");

  const secondsLeft = Math.max(0, Math.ceil((Date.parse(attempt.expires_at) - Date.now()) / 1000));
  return <Workspace secondsLeft={secondsLeft} hints={hints?.map((h) => h.body) ?? []} challenge={c} attemptId={attempt.id} initial={files} />;
}
