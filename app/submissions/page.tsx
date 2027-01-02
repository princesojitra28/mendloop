import Link from "next/link";
import { supabaseServer } from "@/lib/supabase";

type Row = { id: string; score: number; solved: boolean; seconds_taken: number; created_at: string;
  files: Record<string, string>; attempts: { challenges: { title: string } | null } };

export default async function Submissions() {
  const db = await supabaseServer();
  const { data, error } = await db.from("submissions")
    .select("id,score,solved,seconds_taken,created_at,files,attempts(challenges(title))")
    .order("created_at", { ascending: false }).limit(50);
  const rows = (data ?? []) as unknown as Row[];
  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl">
      <Link prefetch={false} href="/challenges"
        className="-ml-3 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back
      </Link>
      <section className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Your progress</p>
        <h1 className="mt-2 font-head text-3xl font-extrabold text-[var(--signed-ink)] sm:text-4xl">Submissions</h1>
        <p className="mt-3 text-lg text-mute">Review your submitted solutions and results.</p>
      </section>

      {error && (
        <p role="alert" className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
          Could not load submissions: {error.message}
        </p>
      )}
      {!error && !rows.length && (
        <section className="signed-card mt-7 border border-white/80 px-5 py-10 text-center">
          <h2 className="font-head text-2xl font-extrabold">No submissions yet</h2>
          <p className="mt-2 text-mute">Complete a challenge and submit it to see your results here.</p>
        </section>
      )}
      {!error && rows.length > 0 && (
        <div className="mt-7 grid gap-4">
          {rows.map((s) => (
            <details key={s.id} className="signed-card overflow-hidden border border-white/80">
              <summary className="cursor-pointer list-none p-4 sm:p-5">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1.7fr)_0.65fr_0.9fr_0.8fr_1.35fr] sm:items-center">
                  <div>
                    <span className="text-sm text-mute">Challenge</span>
                    <strong className="mt-1 block font-head text-lg text-ink">{s.attempts.challenges?.title ?? "Challenge"}</strong>
                  </div>
                  <div>
                    <span className="text-sm text-mute">Score</span>
                    <strong className="mt-1 block text-ink">{s.score}</strong>
                  </div>
                  <div>
                    <span className="block text-sm text-mute">Status</span>
                    <span className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                      s.solved
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}>
                      {s.solved ? "Solved" : "Not solved"}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-mute">Duration</span>
                    <strong className="mt-1 block text-ink">{Math.floor(s.seconds_taken / 60)}m {s.seconds_taken % 60}s</strong>
                  </div>
                  <div>
                    <span className="text-sm text-mute">Date</span>
                    <time className="mt-1 block text-ink" dateTime={s.created_at}>
                      {new Date(s.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                    </time>
                  </div>
                </div>
              </summary>
              <div className="border-t border-[#d6e2ec] bg-[#f4f9fc] p-4 sm:p-5">
                {Object.entries(s.files).map(([path, code]) => (
                  <div key={path} className="mt-4 first:mt-0">
                    <h2 className="font-semibold text-ink">{path}</h2>
                    <pre className="mt-2 max-w-full overflow-x-auto rounded-xl border border-[#34405e] bg-[#10182c] p-3 font-mono text-sm text-slate-200">{code}</pre>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
      </div>
    </main>
  );
}
