import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

type Attempt = {
  id: string;
  challenge_id: string;
  challenges: { title: string } | null;
};

type Submission = {
  attempt_id: string;
  score: number;
  solved: boolean;
};

export default async function Progress() {
  const db = await supabaseServer();
  const { data: claimsData } = await db.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { data: attemptData, error: attemptError } = await db.from("attempts")
    .select("id,challenge_id,challenges(title)").eq("user_id", userId);
  const attempts = (attemptData ?? []) as unknown as Attempt[];
  const attemptIds = attempts.map((attempt) => attempt.id);

  const { data: submissionData, error: submissionError } = attemptIds.length
    ? await db.from("submissions").select("attempt_id,score,solved").in("attempt_id", attemptIds)
    : { data: [] as Submission[], error: null };
  const submissions = (submissionData ?? []) as unknown as Submission[];

  const challengeTitles = new Map(attempts.map((attempt) => [attempt.challenge_id, attempt.challenges?.title ?? "Challenge"]));
  const attemptChallenges = new Map(attempts.map((attempt) => [attempt.id, attempt.challenge_id]));
  const attempted = new Set(attempts.map((attempt) => attempt.challenge_id));
  const solved = new Set<string>();
  const bestScores = new Map<string, number>();

  submissions.forEach((submission) => {
    const challengeId = attemptChallenges.get(submission.attempt_id);
    if (!challengeId) return;
    if (submission.solved) solved.add(challengeId);
    const current = bestScores.get(challengeId);
    if (current === undefined || submission.score > current) bestScores.set(challengeId, submission.score);
  });

  const error = attemptError ?? submissionError;
  const bestRows = [...bestScores.entries()].map(([challengeId, score]) => ({
    challengeId,
    title: challengeTitles.get(challengeId) ?? "Challenge",
    score,
  }));

  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/challenges"
          className="-ml-3 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Link>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--signed-accent)]">Your activity</p>
        <h1 className="mt-2 font-head text-3xl font-extrabold text-[var(--signed-ink)] sm:text-4xl">Progress</h1>
        <p className="mt-3 text-lg text-[var(--signed-muted)]">A clear view of your challenge activity.</p>

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            Could not load your progress.
          </p>
        )}

        {!error && (
          <>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {[
                ["Challenges attempted", attempted.size],
                ["Challenges solved", solved.size],
                ["Total submissions", submissions.length],
              ].map(([label, value]) => (
                <div key={label} className="signed-card border border-white/80 p-5">
                  <p className="text-sm font-semibold text-[var(--signed-muted)]">{label}</p>
                  <strong className="mt-2 block font-head text-4xl text-[var(--signed-ink)]">{value}</strong>
                </div>
              ))}
            </div>

            {bestRows.length === 0 ? (
              <section className="signed-card mt-7 border border-white/80 px-5 py-10 text-center">
                <h2 className="font-head text-2xl font-extrabold text-[var(--signed-ink)]">No progress yet</h2>
                <p className="mt-2 text-[var(--signed-muted)]">Submit a challenge to see your best score here.</p>
              </section>
            ) : (
              <section className="signed-card mt-7 overflow-hidden border border-white/80">
                <div className="border-b border-[#d6e2ec] px-5 py-4">
                  <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">Best score per challenge</h2>
                </div>
                <ul>
                  {bestRows.map((row) => (
                    <li key={row.challengeId} className="flex items-center justify-between gap-4 border-b border-[#d6e2ec] px-5 py-4 last:border-b-0">
                      <span className="font-semibold text-[var(--signed-ink)]">{row.title}</span>
                      <strong className="rounded-full bg-[#dcecf7] px-3 py-1 text-sm text-[var(--signed-accent)]">{row.score}</strong>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
