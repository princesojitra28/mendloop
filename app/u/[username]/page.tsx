import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

type PublicProfile = {
  username: string;
  first_name: string | null;
  last_name: string | null;
  skill_level: string | null;
  solved_count: number;
};

export default async function PublicProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const db = await supabaseServer();
  const { data: claimsData } = await db.auth.getClaims();
  if (!claimsData?.claims.sub) redirect("/login");

  const { data, error } = await db.rpc("get_public_profile", { p_username: username });
  if (error) throw new Error(error.message);
  const profile = (data as PublicProfile[] | null)?.[0];
  if (!profile) notFound();

  const name = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.username;
  const initials = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <section className="signed-card border border-white/80 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-[var(--signed-accent)] font-head text-xl font-extrabold text-white">
              {initials}
            </span>
            <div>
              <h1 className="font-head text-3xl font-extrabold text-[var(--signed-ink)]">{name}</h1>
              <p className="mt-1 font-semibold text-[var(--signed-accent)]">@{profile.username}</p>
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#d6e2ec] bg-[#f4f9fc] p-4">
              <p className="text-sm font-semibold text-[var(--signed-muted)]">Skill level</p>
              <p className="mt-2 font-head text-xl font-extrabold text-[var(--signed-ink)]">
                {profile.skill_level ?? "Not set"}
              </p>
            </div>
            <div className="rounded-xl border border-[#d6e2ec] bg-[#f4f9fc] p-4">
              <p className="text-sm font-semibold text-[var(--signed-muted)]">Challenges solved</p>
              <p className="mt-2 font-head text-xl font-extrabold text-[var(--signed-ink)]">
                {profile.solved_count}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
