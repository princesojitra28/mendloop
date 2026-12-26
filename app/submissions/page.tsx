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
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/challenges" className="underline">Back to challenges</Link>
      <h1 className="mt-4 font-head text-4xl font-extrabold">Submissions</h1>
      {error && <p role="alert">{error.message}</p>}
      {!error && !rows.length && <p className="mt-4">No submissions yet. Submit a challenge to see it here.</p>}
      {rows.map((s) => (
        <details key={s.id} className="mt-3 border border-line bg-panel p-4">
          <summary className="cursor-pointer">
            <strong>{s.attempts.challenges?.title ?? "Challenge"}</strong>: score {s.score}{s.solved ? ", solved" : ""}.
            Time {Math.floor(s.seconds_taken / 60)}m {s.seconds_taken % 60}s.
            {" "}{new Date(s.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
          </summary>
          {Object.entries(s.files).map(([path, code]) => (
            <div key={path} className="mt-3">
              <h2 className="font-semibold">{path}</h2>
              <pre className="overflow-x-auto bg-bg p-3 text-sm">{code}</pre>
            </div>
          ))}
        </details>
      ))}
    </main>
  );
}
