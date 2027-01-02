import Link from "next/link";
import { requestPasswordReset } from "./actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;
  return (
    <main className="signed-page flex min-h-dvh items-center justify-center px-4 py-12">
      <section className="signed-card w-full max-w-md border border-white/80 p-8">
        <Link
          prefetch={false}
          href="/login"
          className="inline-flex w-fit items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-[#17213a] hover:bg-[#eaf4fb]"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to login
        </Link>
        <h1 className="mt-4 font-head text-3xl font-extrabold text-[var(--signed-ink)]">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm text-[var(--signed-muted)]">
          Enter your account email and we&apos;ll send you a link to reset your password.
        </p>

        {sent ? (
          <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Check your email for a password reset link.
          </p>
        ) : (
          <form action={requestPasswordReset} className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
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
              Send reset link
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
