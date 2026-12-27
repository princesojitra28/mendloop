import { notFound, redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/admin";
import { supabaseServer } from "@/lib/supabase";
import Workspace, { type Files } from "./Workspace";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await supabaseServer();
  const [claimsResult, challengeResult] = await Promise.all([
    db.auth.getClaims(),
    db.from("challenges").select("*").eq("slug", slug).eq("published", true).maybeSingle(),
  ]);
  const userId = claimsResult.data?.claims.sub;
  if (!userId) redirect("/login");
  const c = challengeResult.data;
  if (!c) notFound();

  const admin = supabaseAdmin();
  const hintsPromise = admin.from("hints").select("body").eq("challenge_id", c.id).order("position");
  let { data: attempt, error } = await
    admin.from("attempts").select("id,expires_at")
      .eq("user_id", userId).eq("challenge_id", c.id).order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (!attempt && !error) {
    ({ data: attempt, error } = await
      admin.from("attempts").insert({
        user_id: userId, challenge_id: c.id,
        expires_at: new Date(Date.now() + c.time_limit_min * 60_000).toISOString(),
      }).select("id,expires_at").single());
  }
  if (!attempt) throw new Error(error?.message ?? "Could not start the attempt");

  const [original, saved, hintsResult] = await Promise.all([
    db.from("challenge_files").select("path,content,is_locked").eq("challenge_id", c.id).order("path"),
    db.from("attempt_files").select("path,content").eq("attempt_id", attempt.id),
    hintsPromise,
  ]);
  const files: Files = {};
  original.data?.forEach((f) => (files[f.path] = { content: f.content, locked: f.is_locked }));
  saved.data?.forEach((f) => {
    if (!files[f.path]?.locked) files[f.path] = { content: f.content, locked: false };
  });
  files["scratch/playground.js"] ??= { content: "// Try ideas here. This does not affect your score.\n", locked: false };

  const hints = hintsResult.data;

  const secondsLeft = Math.max(0, Math.ceil((Date.parse(attempt.expires_at) - Date.now()) / 1000));
  return <Workspace secondsLeft={secondsLeft} hints={hints?.map((h) => h.body) ?? []} challenge={c} attemptId={attempt.id} initial={files} />;
}
