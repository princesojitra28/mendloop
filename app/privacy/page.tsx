import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="signed-page min-h-dvh px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <Link
          prefetch={false}
          href="/"
          className="-ml-3 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to home
        </Link>

        <article className="signed-card mt-4 border border-white/80 p-6 sm:p-10">
          <h1 className="font-head text-3xl font-extrabold text-[var(--signed-ink)] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-[var(--signed-muted)]">
            Last updated: January 2027
          </p>

          <div className="mt-8 space-y-6 text-base leading-7 text-[#33415c]">
            <section>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">
                1. What we store
              </h2>
              <p className="mt-2">
                When you create an account, Mendloop stores your email address, name, username,
                learning preferences, and friend connections in Supabase (PostgreSQL). We also save
                your challenge attempts, code snapshots, submissions, scores, and AI tutor chat
                history so you can track your progress and review past work.
              </p>
            </section>

            <section>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">
                2. AI Debugging Tutor
              </h2>
              <p className="mt-2">
                When you ask the AI tutor a question, the challenge description, your current
                challenge files, visible test results from your last run, and recent chat messages
                are sent to the Groq API to generate hints. Hidden test cases and your password are
                never sent to the AI provider.
              </p>
            </section>

            <section>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">
                3. Running your code
              </h2>
              <p className="mt-2">
                When you click <strong>Run Checks</strong>, <strong>Submit</strong>, or run a
                scratch file, your challenge code and tests are executed inside an isolated
                sandbox (OnlineCompiler.io in production, or local Docker during development).
              </p>
            </section>

            <section>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">
                4. Visibility &amp; Friends
              </h2>
              <p className="mt-2">
                New accounts are hidden from friend search by default. You can turn discovery on or
                off anytime from <strong>Edit profile</strong>.
              </p>
            </section>

            <section>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">
                5. Terms of use
              </h2>
              <p className="mt-2">
                Mendloop is provided for learning and debugging practice. Please do not abuse the
                code runner, AI tutor, or other users. We may update challenges, features, or these
                notes as the project evolves.
              </p>
            </section>
          </div>
        </article>
      </div>
    </main>
  );
}
