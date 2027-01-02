import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import ChangePasswordForm from "./ChangePasswordForm";

export default async function ChangePasswordPage() {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-md">
        <Link
          prefetch={false}
          href="/challenges"
          className="-ml-3 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Link>
        <section className="signed-card mt-2 w-full border border-white/80 p-8">
          <h1 className="font-head text-3xl font-extrabold text-[var(--signed-ink)]">
            Change password
          </h1>
          <p className="mt-2 text-sm text-[var(--signed-muted)]">
            Enter your current password and choose a new password (at least 8 characters).
          </p>
          <ChangePasswordForm />
        </section>
      </div>
    </main>
  );
}
