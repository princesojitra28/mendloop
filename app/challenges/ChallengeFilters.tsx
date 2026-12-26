"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";

type Params = { q?: string; language?: string; difficulty?: string; skill?: string };
type Options = { languages: string[]; difficulties: string[]; skills: string[] };

function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn min-w-24 disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Searching..." : "Search"}
    </button>
  );
}

export default function ChallengeFilters({ params, options }: { params: Params; options: Options }) {
  const select = (name: keyof Params, label: string, allLabel: string, values: string[]) => (
    <label className="grid min-w-0 gap-1">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <select name={name} defaultValue={params[name] ?? ""} className="field w-full">
        <option value="">{allLabel}</option>
        {values.map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
    </label>
  );

  return (
    <form action="/challenges" method="get" className="mt-6 rounded-lg border border-line bg-panel p-4 shadow-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <label className="grid min-w-0 gap-1">
          <span className="text-sm font-semibold text-ink">Search by title</span>
          <input name="q" type="search" placeholder="For example, Night Shift" defaultValue={params.q} className="field w-full" />
        </label>
        {select("language", "Language", "All languages", options.languages)}
        {select("difficulty", "Difficulty", "All difficulty levels", options.difficulties)}
        {select("skill", "Skill", "All skills", options.skills)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SearchButton />
        <Link href="/challenges" className="rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-bg">Clear filters</Link>
      </div>
    </form>
  );
}
