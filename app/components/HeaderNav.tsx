"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";

function LogoutButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-bg disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Logging out..." : "Log out"}
    </button>
  );
}

function NavLink({ href, active, children, compact }: { href: string; active: boolean; children: React.ReactNode; compact: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`rounded-md px-3 py-2 font-semibold ${compact ? "text-sm" : "text-sm"} ${
        active ? "bg-accent/10 text-accent" : "text-ink hover:bg-bg hover:text-accent"
      }`}>
      {children}
    </Link>
  );
}

export default function HeaderNav({ isAdmin, logoutAction }: { isAdmin: boolean; logoutAction: () => Promise<void> }) {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  const workspace = pathname.startsWith("/challenges/");
  const challenges = pathname === "/challenges" || pathname.startsWith("/challenges/");
  const submissions = pathname === "/submissions" || pathname.startsWith("/submissions/");
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <header className="border-b border-line bg-panel">
      <div className={`mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 ${workspace ? "py-2" : "py-3"} sm:px-6`}>
        <Link href="/challenges" aria-label="Mendloop challenges"
          className={`mr-auto font-head font-extrabold text-ink ${workspace ? "text-lg" : "text-xl"}`}>
          Mendloop
        </Link>
        <nav aria-label="Primary" className="flex flex-wrap items-center gap-1">
          <NavLink href="/challenges" active={challenges} compact={workspace}>Challenges</NavLink>
          <NavLink href="/submissions" active={submissions} compact={workspace}>Submissions</NavLink>
          {isAdmin && <NavLink href="/admin" active={admin} compact={workspace}>Admin</NavLink>}
        </nav>
        <form action={logoutAction}>
          <LogoutButton />
        </form>
      </div>
    </header>
  );
}
