"use server";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { adminDb } from "./gate";

export async function save(id: string, form: FormData) {
  const db = await adminDb();
  const text = (k: string) => String(form.get(k) ?? "").replace(/\r\n/g, "\n").trim();
  const list = (k: string) => form.getAll(k).map((v) => String(v).replace(/\r\n/g, "\n"));
  const [paths, contents, locks] = [list("path"), list("content"), list("locked")];
  const [names, codes, hidden] = [list("test_name"), list("test_code"), list("test_hidden")];
  const payload = {
    id: id === "new" ? null : id,
    slug: text("slug"), title: text("title"), description: text("description"), context: text("context"),
    issues: text("issues"), rules: text("rules"), language: text("language"), difficulty: text("difficulty"),
    time_limit_min: Number(text("time_limit_min")), published: text("published") === "yes",
    skills: text("skills").split(",").map((s) => s.trim()).filter(Boolean),
    files: paths.map((p, i) => ({ path: p.trim(), content: contents[i], is_locked: locks[i] === "yes" })).filter((f) => f.path),
    tests: names.map((n, i) => ({ name: n.trim(), code: codes[i], is_hidden: hidden[i] === "yes" })).filter((t) => t.name),
    hints: list("hint").map((h) => h.trim()).filter(Boolean),
  };
  const { data, error } = await db.rpc("save_challenge", { p: payload });
  if (error) redirect(`/admin/${id}?message=${encodeURIComponent(error.message)}`);
  revalidateTag("challenges");
  redirect(`/admin/${data}?message=Saved`);
}
