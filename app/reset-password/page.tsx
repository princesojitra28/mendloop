import Link from "next/link";
import { updatePassword } from "./actions";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  return (
    <main className="signed-page flex min-h-dvh items-center justify-center px-4 py-12">
      <section className="signed-card w-full max-w-md border border-white/80 p-8">
        <h1 className="font-head text-3xl font-extrabold text-[var(--signed-ink)]">
          Reset password
        </h1>
        <p className="mt-2 text-sm text-[var(--signed-muted)]">
          Choose a new password for your Mendloop account.
        </p>

        {done ? (
          <div className="mt-6 grid gap-4">
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Your password has been updated.
            </p>
            <Link
              prefetch={false}
              href="/challenges"
              className="signed-primary inline-flex min-h-11 items-center justify-center px-5 py-2.5 text-sm font-semibold"
            >
              Go to challenges
            </Link>
          </div>
        ) : (
          <form action={updatePassword} className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
              New password
              <input
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="field signed-control w-full"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
              Confirm new password
              <input
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="field signed-control w-full"
              />
            </label>
            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="signed-primary min-h-11 px-5 py-2.5 text-sm font-semibold"
            >
              Update password
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
