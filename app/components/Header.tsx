import { logout } from "@/app/login/actions";
import { isAdmin } from "@/lib/adminCheck";
import { supabaseServer } from "@/lib/supabase";
import HeaderNav from "./HeaderNav";

export default async function Header() {
  const admin = await isAdmin();
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  const profile = user
    ? (await db.from("profiles").select("first_name,last_name,skill_level").eq("id", user.id).maybeSingle()).data
    : null;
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
