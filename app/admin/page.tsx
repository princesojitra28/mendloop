import Link from "next/link";
import { adminDb } from "./gate";

export default async function Admin() {
  const db = await adminDb();
  const { data } = await db.from("challenges").select("id,title,published,language,difficulty").order("created_at");
  const challenges = data ?? [];
  const published = challenges.filter((c) => c.published).length;
  const draft = challenges.length - published;
  return (
    <main className="admin-page min-h-[calc(100dvh-64px)] px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
      <Link prefetch={false} href="/challenges"
        className="-ml-3 mb-2 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#172033] hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a5600]">Challenge management</p>
          <h1 className="mt-1 font-head text-3xl font-extrabold text-[#172033]">Challenges</h1>
        </div>
        <Link prefetch={false} href="/admin/new" className="admin-primary inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold">Add challenge</Link>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Total", challenges.length],
          ["Published", published],
          ["Draft", draft],
        ].map(([label, value]) => (
          <div key={label} className="admin-panel flex items-center justify-between px-4 py-3">
            <span className="text-sm font-semibold text-[#56617a]">{label}</span>
            <strong className="font-head text-2xl text-[#172033]">{value}</strong>
          </div>
        ))}
      </div>

      {challenges.length === 0 ? (
        <section className="admin-panel mt-6 px-5 py-10 text-center">
          <h2 className="font-head text-xl font-extrabold text-[#172033]">No challenges yet</h2>
          <p className="mt-2 text-sm text-[#56617a]">Add the first challenge to start building the practice list.</p>
          <Link prefetch={false} href="/admin/new" className="admin-primary mt-5 inline-flex px-4 py-2.5 text-sm font-semibold">Add challenge</Link>
        </section>
      ) : (
        <>
          <div className="admin-panel mt-6 hidden overflow-hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-[#d7dde4] bg-[#f7f8fa] text-xs uppercase tracking-wider text-[#56617a]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Language</th>
                  <th className="px-4 py-3 font-semibold">Difficulty</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Edit</th>
                </tr>
              </thead>
              <tbody>
                {challenges.map((c) => (
                  <tr key={c.id} className="border-b border-[#e1e5ea] last:border-b-0 hover:bg-[#f8fafb]">
                    <td className="px-4 py-3 font-semibold text-[#172033]">{c.title}</td>
                    <td className="px-4 py-3 text-sm text-[#56617a]">{c.language}</td>
                    <td className="px-4 py-3 text-sm capitalize text-[#56617a]">{c.difficulty}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${
                        c.published ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-[#8a5600]"
                      }`}>{c.published ? "Published" : "Draft"}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link prefetch={false} href={`/admin/${c.id}`} className="admin-outline inline-flex px-3 py-1.5 text-sm font-semibold">Edit</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-6 grid gap-3 md:hidden">
            {challenges.map((c) => (
              <li key={c.id} className="admin-panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-head text-lg font-extrabold text-[#172033]">{c.title}</h2>
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${c.published ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-[#8a5600]"}`}>
                    {c.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#56617a]">{c.language} · <span className="capitalize">{c.difficulty}</span></p>
                <Link prefetch={false} href={`/admin/${c.id}`} className="admin-outline mt-4 inline-flex px-3 py-1.5 text-sm font-semibold">Edit</Link>
              </li>
            ))}
          </ul>
        </>
      )}
      </div>
    </main>
  );
}
