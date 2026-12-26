import Link from "next/link";
import { supabaseServer } from "@/lib/supabase";
import ChallengeFilters from "./ChallengeFilters";
import ChallengeCardMotion from "./ChallengeCardMotion";
import ChallengeGridMotion from "./ChallengeGridMotion";

type Params = { q?: string; language?: string; difficulty?: string; skill?: string };
type Card = { slug: string; title: string; difficulty: string; language: string; time_limit_min: number; skills: string[] };
const difficultyStyles: Record<string, { label: string; badge: string }> = {
  beginner: { label: "Beginner", badge: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  intermediate: { label: "Intermediate", badge: "border-amber-200 bg-amber-50 text-amber-900" },
  advanced: { label: "Advanced", badge: "border-rose-200 bg-rose-50 text-rose-800" },
};

export default async function Challenges({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const db = await supabaseServer();
  const { data, error } = await db.from("challenges")
    .select("slug,title,difficulty,language,time_limit_min,skills").eq("published", true).order("created_at");
  const all = (data ?? []) as Card[];
  const uniq = (xs: string[]) => [...new Set(xs)].sort();
  const shown = all.filter((c) =>
    (!p.q || c.title.toLowerCase().includes(p.q.toLowerCase())) &&
    (!p.language || c.language === p.language) &&
    (!p.difficulty || c.difficulty === p.difficulty) &&
    (!p.skill || c.skills.includes(p.skill)));

  const languages = uniq(all.map((c) => c.language));
  const skills = uniq(all.flatMap((c) => c.skills));
  const count = `${shown.length} ${shown.length === 1 ? "challenge" : "challenges"}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Practice track</p>
        <h1 className="mt-2 font-head text-4xl font-extrabold text-ink sm:text-5xl">Challenges</h1>
        <p className="mt-3 text-lg text-mute">Read the code, find the bug, and prove your fix with the test suite.</p>
      </section>

      <ChallengeFilters params={p} options={{ languages, difficulties: ["beginner", "intermediate", "advanced"], skills }} />

      {error && (
        <p role="alert" className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
          Could not load challenges: {error.message}
        </p>
      )}
      {!error && shown.length === 0 && (
        <section className="mt-6 rounded-lg border border-line bg-panel px-5 py-10 text-center shadow-sm">
          <h2 className="font-head text-2xl font-extrabold">No challenges match</h2>
          <p className="mt-2 text-mute">Try a different search or clear your filters to see every challenge.</p>
          <Link href="/challenges" className="btn mt-5">Clear filters</Link>
        </section>
      )}
      {!error && shown.length > 0 && (
        <>
          <div className="mt-7 flex items-center justify-between gap-3">
            <p className="font-semibold text-ink">{count}</p>
            <p className="text-sm text-mute">Choose a challenge to start an attempt.</p>
          </div>
          <ChallengeGridMotion>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((c, index) => {
              const difficulty = difficultyStyles[c.difficulty] ?? difficultyStyles.beginner;
              return (
                <li key={c.slug} className="h-full">
                  <ChallengeCardMotion index={index}>
                  <article className="flex h-full flex-col rounded-lg border border-line bg-panel p-5 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${difficulty.badge}`}>{difficulty.label}</span>
                      <span className="rounded-full border border-line bg-bg px-2.5 py-1 text-xs font-semibold text-ink">{c.language}</span>
                    </div>
                    <h2 className="mt-4 font-head text-2xl font-extrabold text-ink">{c.title}</h2>
                    <p className="mt-2 text-sm text-mute">{c.time_limit_min} minutes</p>
                    <div className="mt-4 flex flex-1 flex-wrap content-start gap-2">
                      {c.skills.map((skill) => (
                        <span key={skill} className="rounded-md border border-line bg-bg px-2.5 py-1 text-sm text-ink">{skill}</span>
                      ))}
                    </div>
                    <Link href={`/challenges/${c.slug}`} className="btn mt-5 self-start">Start challenge</Link>
                  </article>
                  </ChallengeCardMotion>
                </li>
              );
            })}
          </ul>
          </ChallengeGridMotion>
        </>
      )}
    </main>
  );
}
