import Link from "next/link";
import { notFound } from "next/navigation";
import { save } from "../actions";
import { adminDb } from "../gate";

const Field = ({ name, label, value, rows }: { name: string; label: string; value?: string | number; rows?: number }) => (
  <label className="grid gap-1">{label}
    {rows ? <textarea name={name} rows={rows} defaultValue={value} className="field font-mono text-sm" />
      : <input name={name} defaultValue={value} className="field" />}
  </label>
);
const Choice = ({ name, label, value, options }: { name: string; label: string; value: string; options: string[] }) => (
  <label className="grid gap-1">{label}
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
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/admin" className="underline">Back to admin</Link>
      {message && <p role="status" className="mt-3 border-l-4 border-accent pl-3">{message}</p>}
      <form key={message} action={save.bind(null, id)} className="mt-4 grid gap-4">
        <Field name="title" label="Title" value={c.title} />
        <Field name="slug" label="Web address name (example: my-challenge)" value={c.slug} />
        <Field name="language" label="Language (the runner supports JavaScript only)" value={c.language ?? "JavaScript"} />
        <Choice name="difficulty" label="Difficulty" value={c.difficulty ?? "beginner"} options={["beginner", "intermediate", "advanced"]} />
        <Field name="time_limit_min" label="Time limit (minutes)" value={c.time_limit_min ?? 30} />
        <Field name="skills" label="Skills (comma separated)" value={c.skills?.join(", ")} />
        <Choice name="published" label="Published" value={yn(c.published)} options={["no", "yes"]} />
        <Field name="description" label="Description" value={c.description} rows={3} />
        <Field name="context" label="Context" value={c.context} rows={3} />
        <Field name="issues" label="Reported issues" value={c.issues} rows={4} />
        <Field name="rules" label="Task and rules" value={c.rules} rows={4} />
        <h2 className="font-head text-2xl">Files</h2>
        <p className="text-mute">Fill the empty row to add one. Clear a name to remove it. Save to get a new empty row.</p>
        {[...c.files, {}].map((f: any, i: number) => (
          <fieldset key={i} className="grid gap-2 border border-line p-3">
            <Field name="path" label="File name" value={f.path} />
            <Choice name="locked" label="Locked" value={yn(f.is_locked)} options={["no", "yes"]} />
            <Field name="content" label="Content" value={f.content} rows={6} />
          </fieldset>
        ))}
        <h2 className="font-head text-2xl">Tests</h2>
        {[...c.tests, {}].map((t: any, i: number) => (
          <fieldset key={i} className="grid gap-2 border border-line p-3">
            <Field name="test_name" label="Test name" value={t.name} />
            <Choice name="test_hidden" label="Hidden" value={yn(t.is_hidden)} options={["no", "yes"]} />
            <Field name="test_code" label='Code (use load("file") and assert)' value={t.code} rows={4} />
          </fieldset>
        ))}
        <h2 className="font-head text-2xl">Hints</h2>
        {[...c.hints, {}].map((h: any, i: number) => <Field key={i} name="hint" label={`Hint ${i + 1}`} value={h.body} rows={2} />)}
        <button className="btn">Save challenge</button>
      </form>
    </main>
  );
}
