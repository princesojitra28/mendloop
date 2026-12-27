import { logout } from "@/app/login/actions";
import { isAdmin } from "@/lib/adminCheck";
import { supabaseServer } from "@/lib/supabase";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import HeaderNav from "./HeaderNav";

export default async function Header() {
  const admin = await isAdmin();
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  const profile = user
    ? (await db.from("profiles").select("first_name,last_name,skill_level,username").eq("id", user.id).maybeSingle()).data
    : null;
  const path = (await headers()).get("x-mendloop-path") ?? "";
  const setupAllowed = path === "/profile" || path === "/login" || path === "/signup";
  const activeChallenge = path.startsWith("/challenges/");
  if (user && profile && !profile.username && path && !setupAllowed && !activeChallenge) {
    redirect("/profile?username=required");
  }
  return (
    <HeaderNav
      isAdmin={admin}
      isLoggedIn={Boolean(user)}
      email={user?.email ?? ""}
      profile={profile}
      logoutAction={logout}
    />
  );
}
