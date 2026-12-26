import Link from "next/link";
import { adminDb } from "./gate";
import { logout } from "../login/actions";

export default async function Admin() {
  const db = await adminDb();
  const { data } = await db.from("challenges").select("id,title,published").order("created_at");
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/challenges" className="underline">Back to challenges</Link>
      <form action={logout} className="mt-4">
        <button className="btn">Log out</button>
      </form>
      <h1 className="my-4 font-head text-4xl font-extrabold">Admin</h1>
      <Link href="/admin/new" className="btn">Add challenge</Link>
      <ul className="mt-6">{data?.map((c) => (
        <li key={c.id} className="border-b border-line py-2">
          <Link href={`/admin/${c.id}`} className="underline">{c.title}</Link> {c.published ? "" : "(draft)"}
        </li>
      ))}</ul>
    </main>
  );
}
