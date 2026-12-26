import { logout } from "@/app/login/actions";
import { isAdmin } from "@/lib/adminCheck";
import HeaderNav from "./HeaderNav";

export default async function Header() {
  const admin = await isAdmin();
  return <HeaderNav isAdmin={admin} logoutAction={logout} />;
}
