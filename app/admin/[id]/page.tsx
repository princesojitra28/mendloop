import Link from "next/link";
import { notFound } from "next/navigation";
import { save } from "../actions";
import { adminDb } from "../gate";

const Field = ({ name, label, value, rows, mono }: { name: string; label: string; value?: string | number; rows?: number; mono?: boolean }) => (
  <label className="grid gap-1 text-sm font-semibold">{label}
    {rows ? <textarea name={name} rows={rows} defaultValue={value} className={`field text-sm ${mono ? "font-mono" : ""}`} />
      : <input name={name} defaultValue={value} className="field" />}
  </label>
);
const Choice = ({ name, label, value, options }: { name: string; label: string; value: string; options: string[] }) => (
  <label className="grid gap-1 text-sm font-semibold">{label}
    <select name={name} defaultValue={value} className="field">{options.map((o) => <option key={o}>{o}</option>)}</select>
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
    <main className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-10 lg:px-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Challenge editor</p>
        <h1 className="mt-2 font-head text-4xl font-extrabold text-ink">{id === "new" ? "Add challenge" : "Edit challenge"}</h1>
      </div>
      {message && <p role="status" className="mt-5 rounded-lg border border-accent/30 bg-panel px-4 py-3 text-ink">{message}</p>}
      <form key={message} action={save.bind(null, id)} className="mt-7 grid gap-6">
        <section className="rounded-lg border border-line bg-panel p-5 shadow-sm sm:p-6">
          <h2 className="font-head text-2xl font-extrabold">Details</h2>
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

        <section className="rounded-lg border border-line bg-panel p-5 shadow-sm sm:p-6">
          <h2 className="font-head text-2xl font-extrabold">Description</h2>
          <div className="mt-5 grid gap-4">
            <Field name="description" label="Description" value={c.description} rows={3} />
            <Field name="context" label="Context" value={c.context} rows={3} />
            <Field name="issues" label="Reported issues" value={c.issues} rows={4} />
            <Field name="rules" label="Task and rules" value={c.rules} rows={4} />
          </div>
        </section>

        <section className="rounded-lg border border-line bg-panel p-5 shadow-sm sm:p-6">
          <h2 className="font-head text-2xl font-extrabold">Files</h2>
          <p className="mt-2 text-sm text-mute">Fill the empty row to add one. Clear a name to remove it. Save to get a new empty row.</p>
          <div className="mt-5 grid gap-3">
            {[...c.files, {}].map((f: any, i: number) => (
              <details key={i} open={!f.path} className="rounded-lg border border-line bg-bg">
                <summary className="cursor-pointer list-none px-4 py-3 font-semibold">
                  {f.path || `New file ${i + 1}`} <span className="ml-2 text-sm text-mute">{f.is_locked ? "Locked" : "Editable"}</span>
                </summary>
                <fieldset className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
                  <Field name="path" label="File name" value={f.path} />
                  <Choice name="locked" label="Locked" value={yn(f.is_locked)} options={["no", "yes"]} />
                  <div className="sm:col-span-2"><Field name="content" label="Content" value={f.content} rows={10} mono /></div>
                </fieldset>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-line bg-panel p-5 shadow-sm sm:p-6">
          <h2 className="font-head text-2xl font-extrabold">Tests</h2>
          <div className="mt-5 grid gap-3">
            {[...c.tests, {}].map((t: any, i: number) => (
              <details key={i} open={!t.name} className="rounded-lg border border-line bg-bg">
                <summary className="cursor-pointer list-none px-4 py-3 font-semibold">
                  {t.name || `New test ${i + 1}`} <span className="ml-2 text-sm text-mute">{t.is_hidden ? "Hidden" : "Visible"}</span>
                </summary>
                <fieldset className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
                  <Field name="test_name" label="Test name" value={t.name} />
                  <Choice name="test_hidden" label="Hidden" value={yn(t.is_hidden)} options={["no", "yes"]} />
                  <div className="sm:col-span-2"><Field name="test_code" label='Code (use load("file") and assert)' value={t.code} rows={10} mono /></div>
                </fieldset>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-line bg-panel p-5 shadow-sm sm:p-6">
          <h2 className="font-head text-2xl font-extrabold">Hints</h2>
          <div className="mt-5 grid gap-4">
            {[...c.hints, {}].map((h: any, i: number) => <Field key={i} name="hint" label={`Hint ${i + 1}`} value={h.body} rows={3} />)}
          </div>
        </section>

        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-panel/95 px-4 py-3 shadow-[0_-8px_24px_rgba(23,33,58,0.12)] backdrop-blur sm:px-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <Link href="/admin" className="rounded-md px-3 py-2 font-semibold text-ink hover:bg-bg">Back to admin</Link>
            <button className="btn">Save challenge</button>
          </div>
        </div>
      </form>
    </main>
  );
}
