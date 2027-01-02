import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import ProfileForm from "./ProfileForm";

export default async function Profile({ searchParams }: { searchParams: Promise<{ username?: string }> }) {
  const params = await searchParams;
  const db = await supabaseServer();
  const { data: claimsData } = await db.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { data, error } = await db.from("profiles").select(
    "first_name,last_name,learning_purpose,skill_level,organization,username,username_changed_at,discoverable"
  ).eq("id", userId).maybeSingle();
  if (error) console.error("Could not load profile", { code: error.code, message: error.message });

  const initial = {
    firstName: data?.first_name ?? "",
    lastName: data?.last_name ?? "",
    learningPurpose: data?.learning_purpose ?? "",
    skillLevel: data?.skill_level ?? "",
    organization: data?.organization ?? "",
    username: data?.username ?? "",
    discoverable: data?.discoverable ?? false,
  };

  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/challenges"
          className="-ml-3 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Link>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--signed-accent)]">Account</p>
        <h1 className="mt-2 font-head text-3xl font-extrabold text-[var(--signed-ink)] sm:text-4xl">Edit profile</h1>
        <p className="mt-3 text-lg text-[var(--signed-muted)]">Keep your learning details up to date.</p>
        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            Could not load your profile.
          </p>
        )}
        <div className="mt-7">
          <ProfileForm email={claimsData?.claims.email ?? ""}
            initial={initial} loadFailed={Boolean(error)}
            usernameChangedAt={data?.username_changed_at ?? null}
            usernameRequired={params.username === "required"} />
        </div>
      </div>
    </main>
  );
}
