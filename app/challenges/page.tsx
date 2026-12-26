import Link from "next/link";
import { supabaseServer } from "@/lib/supabase";
import { logout } from "../login/actions";

type Params = { q?: string; language?: string; difficulty?: string; skill?: string };
type Card = { slug: string; title: string; difficulty: string; language: string; time_limit_min: number; skills: string[] };
const stripe: Record<string, string> = { beginner: "border-l-emerald-500", intermediate: "border-l-amber-500", advanced: "border-l-rose-500" };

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

  const select = (name: keyof Params, label: string, options: string[]) => (
    <select name={name} aria-label={label} defaultValue={p[name] ?? ""} className="field">
      <option value="">{label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="flex items-center justify-between">
        <h1 className="font-head text-4xl font-extrabold">Mendloop challenges</h1>
        <Link href="/submissions" className="ml-auto mr-4 underline">Submissions</Link>
        <form action={logout}><button className="underline">Log out</button></form>
      </header>
      <form key={JSON.stringify(p)} className="mt-6 flex flex-wrap gap-2">
        <input name="q" aria-label="Search by title" placeholder="Search by title" defaultValue={p.q} className="field grow" />
        {select("language", "All languages", uniq(all.map((c) => c.language)))}
        {select("difficulty", "All levels", ["beginner", "intermediate", "advanced"])}
        {select("skill", "All skills", uniq(all.flatMap((c) => c.skills)))}
        <button className="btn">Search</button>
        <Link href="/challenges" className="px-2 py-2 underline">Clear</Link>
      </form>
      {error && <p role="alert" className="mt-6">Could not load challenges: {error.message}</p>}
      {!error && shown.length === 0 && <p className="mt-6">No challenges match. Clear the filters to see all of them.</p>}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {shown.map((c) => (
          <li key={c.slug} className={`flex flex-col gap-3 border border-l-8 border-line bg-panel p-5 ${stripe[c.difficulty]}`}>
            <h2 className="font-head text-2xl">{c.title}</h2>
            <p className="text-mute">{c.language}, {c.difficulty}, {c.time_limit_min} minutes</p>
            <p className="flex flex-wrap gap-2">{c.skills.map((s) => <span key={s} className="rounded border border-line px-2 text-sm">{s}</span>)}</p>
            <Link href={`/challenges/${c.slug}`} className="btn mt-auto self-start">View Challenge</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
