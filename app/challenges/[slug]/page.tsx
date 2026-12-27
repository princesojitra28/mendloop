import { notFound, redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/admin";
import { supabaseServer } from "@/lib/supabase";
import Workspace, { type Files } from "./Workspace";

type Challenge = {
  id: string;
  title: string;
  description: string;
  context: string;
  issues: string;
  rules: string;
  time_limit_min: number;
};
type OpenChallengePayload = {
  challenge: Challenge | null;
  attempt: { id: string; expires_at: string } | null;
  challenge_files: { path: string; content: string; is_locked: boolean }[];
  attempt_files: { path: string; content: string }[];
  hints: { body: string }[];
};

function isOpenChallengePayload(value: unknown): value is OpenChallengePayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;
  return (payload.challenge === null || typeof payload.challenge === "object")
    && (payload.attempt === null || typeof payload.attempt === "object")
    && Array.isArray(payload.challenge_files)
    && Array.isArray(payload.attempt_files)
    && Array.isArray(payload.hints);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await supabaseServer();
  const claimsResult = await db.auth.getClaims();
  const userId = claimsResult.data?.claims.sub;
  if (!userId) redirect("/login");

  const admin = supabaseAdmin();
  const { data, error } = await admin.rpc("open_challenge", { p_user_id: userId, p_slug: slug });
  if (error) throw new Error(error.message);
  if (!isOpenChallengePayload(data)) throw new Error("Could not load the challenge.");
  const c = data.challenge;
  const attempt = data.attempt;
  if (!c) notFound();
  if (!attempt) throw new Error("Could not start the attempt");

  const files: Files = {};
  data.challenge_files.forEach((f) => (files[f.path] = { content: f.content, locked: f.is_locked }));
  data.attempt_files.forEach((f) => {
    if (!files[f.path]?.locked) files[f.path] = { content: f.content, locked: false };
  });
  files["scratch/playground.js"] ??= { content: "// Try ideas here. This does not affect your score.\n", locked: false };

  const secondsLeft = Math.max(0, Math.ceil((Date.parse(attempt.expires_at) - Date.now()) / 1000));
  return <Workspace secondsLeft={secondsLeft} hints={data.hints.map((h) => h.body)} challenge={c} attemptId={attempt.id} initial={files} />;
}
