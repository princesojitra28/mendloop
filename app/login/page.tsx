import { authenticate } from "./actions";
import { safeRedirectPath } from "@/lib/safeRedirect";

export default async function Login({ searchParams }: { searchParams: Promise<{ message?: string; next?: string }> }) {
  const { message, next } = await searchParams;
  const redirectTo = safeRedirectPath(next);
  return (
    <main className="mx-auto max-w-sm px-4 py-20">
      <h1 className="font-head text-5xl font-extrabold">Mendloop</h1>
      <p className="mt-2 text-mute">Read the code. Find the bug. Prove the fix.</p>
      <form action={authenticate} className="mt-8 grid gap-3">
        {redirectTo && <input type="hidden" name="next" value={redirectTo} />}
        <label className="grid gap-1">Email<input name="email" type="email" required className="field" /></label>
        <label className="grid gap-1">Password<input name="password" type="password" required minLength={6} className="field" /></label>
        {message && <p role="alert" className="border-l-4 border-accent pl-3">{message}</p>}
        <button name="intent" value="login" className="btn">Log in</button>
        <button name="intent" value="signup" className="field font-semibold">Create account</button>
      </form>
    </main>
  );
}
