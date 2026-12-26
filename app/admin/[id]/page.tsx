import Link from "next/link";
import { notFound } from "next/navigation";
import { save } from "../actions";
import { adminDb } from "../gate";

const Field = ({ name, label, value, rows, mono }: { name: string; label: string; value?: string | number; rows?: number; mono?: boolean }) => (
  <label className="grid gap-1.5 text-sm font-semibold text-[#253247]">{label}
    {rows ? <textarea name={name} rows={rows} defaultValue={value} className={`admin-field field text-sm ${mono ? "font-mono" : ""}`} />
      : <input name={name} defaultValue={value} className="admin-field field" />}
  </label>
);
const Choice = ({ name, label, value, options }: { name: string; label: string; value: string; options: string[] }) => (
  <label className="grid gap-1.5 text-sm font-semibold text-[#253247]">{label}
    <select name={name} defaultValue={value} className="admin-field field">{options.map((o) => <option key={o}>{o}</option>)}</select>
  </label>
);
const yn = (b?: boolean) => (b ? "yes" : "no");

export default async function Edit({ params, searchParams }:
  { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string }> }) {
  const [{ id }, { message }] = await Promise.all([params, searchParams]);
  const db = await adminDb();
  let c: any = { files: [], tests: [], hints: [] };
  if (id !== "new") {
    const { data } = await db.from("challenges")
      .select("*,files:challenge_files(*),tests(*),hints(*)").eq("id", id).maybeSingle();
    if (!data) notFound();
    c = data;
    c.files.sort((a: any, b: any) => a.path.localeCompare(b.path));
    c.tests.sort((a: any, b: any) => a.name.localeCompare(b.name));
    c.hints.sort((a: any, b: any) => a.position - b.position);
  }
  return (
    <main className="admin-page min-h-[calc(100dvh-64px)] px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a5600]">Challenge editor</p>
        <h1 className="mt-1 font-head text-3xl font-extrabold text-[#172033]">{id === "new" ? "Add challenge" : "Edit challenge"}</h1>
      </div>
      {message && <p role="status" className="admin-panel mt-5 border-amber-300 px-4 py-3 text-sm text-[#172033]">{message}</p>}
      <form key={message} action={save.bind(null, id)} className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="grid gap-5">
        <section className="admin-panel p-4 sm:p-5">
          <h2 className="font-head text-xl font-extrabold text-[#172033]">Details</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field name="title" label="Title" value={c.title} />
            <Field name="slug" label="Web address name (example: my-challenge)" value={c.slug} />
            <Field name="language" label="Language (the runner supports JavaScript only)" value={c.language ?? "JavaScript"} />
            <Choice name="difficulty" label="Difficulty" value={c.difficulty ?? "beginner"} options={["beginner", "intermediate", "advanced"]} />
            <Field name="time_limit_min" label="Time limit (minutes)" value={c.time_limit_min ?? 30} />
            <Field name="skills" label="Skills (comma separated)" value={c.skills?.join(", ")} />
            <Choice name="published" label="Published" value={yn(c.published)} options={["no", "yes"]} />
          </div>
        </section>

        <section className="admin-panel p-4 sm:p-5">
          <h2 className="font-head text-xl font-extrabold text-[#172033]">Description</h2>
          <div className="mt-5 grid gap-4">
            <Field name="description" label="Description" value={c.description} rows={3} />
            <Field name="context" label="Context" value={c.context} rows={3} />
            <Field name="issues" label="Reported issues" value={c.issues} rows={4} />
            <Field name="rules" label="Task and rules" value={c.rules} rows={4} />
          </div>
        </section>

        <section className="admin-panel p-4 sm:p-5">
          <h2 className="font-head text-xl font-extrabold text-[#172033]">Files</h2>
          <p className="mt-2 text-sm text-mute">Fill the empty row to add one. Clear a name to remove it. Save to get a new empty row.</p>
          <div className="mt-5 grid gap-3">
            {[...c.files, {}].map((f: any, i: number) => (
              <details key={i} open={!f.path} className="rounded-[var(--admin-radius)] border border-[#d7dde4] bg-[#f7f8fa]">
                <summary className="cursor-pointer list-none px-3 py-2.5 text-sm font-semibold">
                  {f.path || `New file ${i + 1}`} <span className="ml-2 text-sm text-mute">{f.is_locked ? "Locked" : "Editable"}</span>
                </summary>
                <fieldset className="grid gap-3 border-t border-[#d7dde4] p-3 sm:grid-cols-2">
                  <Field name="path" label="File name" value={f.path} />
                  <Choice name="locked" label="Locked" value={yn(f.is_locked)} options={["no", "yes"]} />
                  <div className="sm:col-span-2"><Field name="content" label="Content" value={f.content} rows={10} mono /></div>
                </fieldset>
              </details>
            ))}
          </div>
        </section>

        <section className="admin-panel p-4 sm:p-5">
          <h2 className="font-head text-xl font-extrabold text-[#172033]">Tests</h2>
          <div className="mt-5 grid gap-3">
            {[...c.tests, {}].map((t: any, i: number) => (
              <details key={i} open={!t.name} className="rounded-[var(--admin-radius)] border border-[#d7dde4] bg-[#f7f8fa]">
                <summary className="cursor-pointer list-none px-3 py-2.5 text-sm font-semibold">
                  {t.name || `New test ${i + 1}`} <span className="ml-2 text-sm text-mute">{t.is_hidden ? "Hidden" : "Visible"}</span>
                </summary>
                <fieldset className="grid gap-3 border-t border-[#d7dde4] p-3 sm:grid-cols-2">
                  <Field name="test_name" label="Test name" value={t.name} />
                  <Choice name="test_hidden" label="Hidden" value={yn(t.is_hidden)} options={["no", "yes"]} />
                  <div className="sm:col-span-2"><Field name="test_code" label='Code (use load("file") and assert)' value={t.code} rows={10} mono /></div>
                </fieldset>
              </details>
            ))}
          </div>
        </section>

        <section className="admin-panel p-4 sm:p-5">
          <h2 className="font-head text-xl font-extrabold text-[#172033]">Hints</h2>
          <div className="mt-5 grid gap-4">
            {[...c.hints, {}].map((h: any, i: number) => <Field key={i} name="hint" label={`Hint ${i + 1}`} value={h.body} rows={3} />)}
          </div>
        </section>

        </div>
        <aside className="admin-panel order-first h-fit p-4 lg:order-none lg:sticky lg:top-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a5600]">Challenge actions</p>
          <p className="mt-2 text-sm leading-5 text-[#56617a]">Save changes when this challenge is ready.</p>
          <div className="mt-4 grid gap-2">
            <button className="admin-primary px-4 py-2.5 text-sm font-semibold">Save challenge</button>
            <Link href="/admin" className="admin-outline inline-flex justify-center px-4 py-2.5 text-sm font-semibold">Back to admin</Link>
          </div>
        </aside>
      </form>
      </div>
    </main>
  );
}
