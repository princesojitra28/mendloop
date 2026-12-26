"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";

type Params = { q?: string; language?: string; difficulty?: string; skill?: string };
type Options = { languages: string[]; difficulties: string[]; skills: string[] };

function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="signed-primary min-h-10 min-w-24 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Searching..." : "Search"}
    </button>
  );
}

export default function ChallengeFilters({ params, options }: { params: Params; options: Options }) {
  const select = (name: keyof Params, label: string, allLabel: string, values: string[]) => (
    <label className="grid min-w-0 gap-1">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <select name={name} defaultValue={params[name] ?? ""} className="field signed-control w-full">
        <option value="">{allLabel}</option>
        {values.map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
    </label>
  );

  return (
    <form action="/challenges" method="get" className="signed-card mt-6 border border-white/80 p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(180px,1.35fr)_repeat(3,minmax(145px,.85fr))_auto_auto] xl:items-end">
        <label className="grid min-w-0 gap-1">
          <span className="text-sm font-semibold text-ink">Search by title</span>
          <input name="q" type="search" placeholder="For example, Night Shift" defaultValue={params.q} className="field signed-control w-full" />
        </label>
        {select("language", "Language", "All languages", options.languages)}
        {select("difficulty", "Difficulty", "All difficulty levels", options.difficulties)}
        {select("skill", "Skill", "All skills", options.skills)}
        <SearchButton />
        <Link href="/challenges" className="signed-control inline-flex min-h-10 items-center justify-center px-3 py-2 text-sm font-semibold text-[var(--signed-accent)] hover:bg-[#eaf4fb]">Clear filters</Link>
      </div>
    </form>
  );
}
