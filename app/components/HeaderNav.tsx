"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";

function LogoutButton({ adminRoute }: { adminRoute: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className={`signed-control px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
        adminRoute ? "text-slate-200 hover:bg-slate-700" : "text-[var(--signed-ink)] hover:bg-[#eaf4fb]"
      }`}>
      {pending ? "Logging out..." : "Log out"}
    </button>
  );
}

function NavLink({ href, active, children, compact, adminRoute }: {
  href: string; active: boolean; children: React.ReactNode; compact: boolean; adminRoute: boolean;
}) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`signed-control px-3 py-2 font-semibold ${compact ? "text-sm" : "text-sm"} ${
        adminRoute
          ? active ? "bg-[#f5b544] text-[#172033]" : "text-slate-200 hover:bg-slate-700 hover:text-white"
          : active ? "bg-[#dcecf7] text-[var(--signed-accent)]" : "text-[var(--signed-ink)] hover:bg-[#eaf4fb] hover:text-[var(--signed-accent)]"
      }`}>
      {children}
    </Link>
  );
}

export default function HeaderNav({ isAdmin, logoutAction }: { isAdmin: boolean; logoutAction: () => Promise<void> }) {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/login") return null;

  const workspace = pathname.startsWith("/challenges/");
  const challenges = pathname === "/challenges" || pathname.startsWith("/challenges/");
  const submissions = pathname === "/submissions" || pathname.startsWith("/submissions/");
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  const adminRoute = admin;

  return (
    <header className={`sticky top-0 border-b backdrop-blur-xl ${adminRoute ? "border-slate-700 bg-[#253247]/95" : "border-white/70 bg-white/80"}`}
      style={{ boxShadow: "var(--signed-shadow-header)", zIndex: "var(--signed-header-z)" }}>
      <div className={`mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 ${workspace ? "py-2" : "py-3"} sm:px-6`}>
        <Link href="/challenges" aria-label="Mendloop challenges"
          className={`mr-auto inline-flex items-center gap-2 font-head font-extrabold ${adminRoute ? "text-white" : "text-[var(--signed-ink)]"} ${workspace ? "text-lg" : "text-xl"}`}>
          <span aria-hidden="true" className={`grid size-8 place-items-center rounded-lg ${adminRoute ? "bg-[#f5b544] text-[#172033]" : "bg-[var(--signed-accent)] text-white"}`}>
            <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="2">
              <path d="M8 6H5a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h3" />
              <path d="M16 6h3a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-3" />
              <path d="m9 9-3 3 3 3M15 9l3 3-3 3" />
            </svg>
          </span>
          <span>Mendloop</span>
          {adminRoute && <span className="rounded bg-[#f5b544] px-2 py-0.5 text-xs font-bold text-[#172033]">Admin</span>}
        </Link>
        <nav aria-label="Primary" className="flex flex-wrap items-center gap-1">
          <NavLink href="/challenges" active={challenges} compact={workspace} adminRoute={adminRoute}>Challenges</NavLink>
          <NavLink href="/submissions" active={submissions} compact={workspace} adminRoute={adminRoute}>Submissions</NavLink>
          {isAdmin && <NavLink href="/admin" active={admin} compact={workspace} adminRoute={adminRoute}>Admin</NavLink>}
        </nav>
        <form action={logoutAction} className="ml-auto sm:ml-0">
          <LogoutButton adminRoute={adminRoute} />
        </form>
      </div>
    </header>
  );
}
