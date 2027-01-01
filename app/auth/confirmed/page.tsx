import Link from "next/link";

export default function EmailConfirmedPage() {
  return (
    <main className="signed-page flex min-h-dvh items-center justify-center px-4 py-12">
      <section className="signed-card w-full max-w-md border border-white/80 p-8 text-center">
        <div
          aria-hidden="true"
          className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"
        >
          <svg viewBox="0 0 24 24" className="size-7 fill-none stroke-current" strokeWidth="2.5">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="mt-5 font-head text-3xl font-extrabold text-[var(--signed-ink)]">
          Email confirmed
        </h1>
        <p className="mt-3 text-[var(--signed-muted)]">
          Your account is verified and ready to use. You can now log in to start solving challenges.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            prefetch={false}
            href="/login"
            className="signed-primary inline-flex min-h-11 items-center justify-center px-6 py-2.5 text-sm font-semibold"
          >
            Go to login
          </Link>
          <Link
            prefetch={false}
            href="/challenges"
            className="signed-control inline-flex min-h-11 items-center justify-center border border-[#d6e2ec] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--signed-ink)] hover:bg-[#eaf4fb]"
          >
            Open challenges
          </Link>
        </div>
      </section>
    </main>
  );
}
