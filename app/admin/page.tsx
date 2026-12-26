import Link from "next/link";
import { adminDb } from "./gate";

export default async function Admin() {
  const db = await adminDb();
  const { data } = await db.from("challenges").select("id,title,published,language,difficulty").order("created_at");
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Challenge management</p>
          <h1 className="mt-2 font-head text-4xl font-extrabold text-ink">Admin</h1>
        </div>
        <Link href="/admin/new" className="btn">Add challenge</Link>
      </div>
      <ul className="mt-7 grid gap-4">
        {data?.map((c) => (
          <li key={c.id} className="flex flex-col gap-4 rounded-lg border border-line bg-panel p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-head text-xl font-extrabold text-ink">{c.title}</h2>
                <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  c.published
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-900"
                }`}>
                  {c.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="mt-2 text-sm text-mute">{c.language} · {c.difficulty}</p>
            </div>
            <Link href={`/admin/${c.id}`} className="btn self-start sm:self-center">Edit</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
