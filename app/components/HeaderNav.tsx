"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

type Profile = {
  first_name: string | null;
  last_name: string | null;
  skill_level: string | null;
  username: string | null;
};

function LogoutButton() {
  const { pending } = useFormStatus();
  return (
    <button role="menuitem" type="submit" disabled={pending}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-[var(--signed-ink)] hover:bg-[#eaf4fb] disabled:cursor-not-allowed disabled:opacity-60">
      <MenuIcon name="logout" /> {pending ? "Logging out..." : "Log out"}
    </button>
  );
}

function MenuIcon({ name }: { name: "submissions" | "progress" | "challenges" | "edit" | "lock" | "friends" | "admin" | "logout" }) {
  const paths = {
    submissions: <><path d="M7 3h10v4H7z" /><path d="M5 5h2v16h10V5h2" /><path d="M9 11h6M9 15h6" /></>,
    progress: <><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" /></>,
    challenges: <><path d="M8 5H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h3" /><path d="M16 5h3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-3" /><path d="m9 9-3 3 3 3M15 9l3 3-3 3" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" /></>,
    lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    friends: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
    admin: <><path d="M12 3 4 7v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V7z" /><path d="M9 12h6M12 9v6" /></>,
    logout: <><path d="M10 5H5v14h5" /><path d="m14 8 4 4-4 4M8 12h10" /></>,
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-current" strokeWidth="1.8">
      {paths[name]}
    </svg>
  );
}

function ProfileMenu({ isAdmin, email, profile, logoutAction, adminRoute }: {
  isAdmin: boolean;
  email: string;
  profile: Profile | null;
  logoutAction: () => Promise<void>;
  adminRoute: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");
  const initials = fullName
    ? fullName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()
    : email.slice(0, 1).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const tileClass = "flex min-w-0 flex-col gap-2 rounded-xl border border-[#d6e2ec] bg-[#f4f9fc] p-3 text-[var(--signed-ink)] hover:border-[var(--signed-accent)] hover:bg-[#eaf4fb]";
  const listClass = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--signed-ink)] hover:bg-[#eaf4fb]";

  return (
    <div ref={menuRef} className="relative ml-auto sm:ml-0">
      <button ref={buttonRef} type="button" aria-label="Open profile menu" aria-haspopup="menu"
        aria-expanded={open} aria-controls="profile-menu"
        onClick={() => setOpen((shown) => !shown)}
        className={`grid size-10 place-items-center rounded-full font-head text-sm font-extrabold shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          adminRoute ? "bg-[#f5b544] text-[#172033] focus-visible:outline-[#f5b544]" : "bg-[var(--signed-accent)] text-white focus-visible:outline-[var(--signed-accent)]"
        }`}>
        {initials}
      </button>
      {open && (
        <div id="profile-menu" role="menu" aria-label="Profile menu"
          className="absolute right-0 top-[calc(100%+0.65rem)] w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#d6e2ec] bg-white p-4 shadow-[0_18px_50px_rgba(23,33,58,.18)]">
          <div role="presentation" className="flex items-center gap-3 border-b border-[#d6e2ec] pb-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[var(--signed-accent)] font-head text-lg font-extrabold text-white">{initials}</span>
            <div className="min-w-0">
              <p className="truncate font-head text-lg font-extrabold text-[var(--signed-ink)]">{fullName || "Name not set"}</p>
              <p className="truncate text-sm text-[var(--signed-muted)]">{email}</p>
              {profile?.username && (
                <p className="truncate text-sm font-semibold text-[var(--signed-accent)]">@{profile.username}</p>
              )}
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--signed-accent)]">
                {profile?.skill_level ? profile.skill_level : "Skill level not set"}
              </p>
            </div>
          </div>
          <div role="presentation" className="mt-4 grid grid-cols-3 gap-2">
            <Link prefetch={false} role="menuitem" href="/submissions" onClick={() => setOpen(false)} className={tileClass}>
              <MenuIcon name="submissions" /><span className="text-xs font-semibold">Submissions</span>
            </Link>
            <Link prefetch={false} role="menuitem" href="/progress" onClick={() => setOpen(false)} className={tileClass}>
              <MenuIcon name="progress" /><span className="text-xs font-semibold">Progress</span>
            </Link>
            <Link prefetch={false} role="menuitem" href="/challenges" onClick={() => setOpen(false)} className={tileClass}>
              <MenuIcon name="challenges" /><span className="text-xs font-semibold">Challenges</span>
            </Link>
          </div>
          <div role="presentation" className="mt-3 border-t border-[#d6e2ec] pt-3">
            <Link prefetch={false} role="menuitem" href="/profile" onClick={() => setOpen(false)} className={listClass}>
              <MenuIcon name="edit" /> Edit profile
            </Link>
            <Link prefetch={false} role="menuitem" href="/change-password" onClick={() => setOpen(false)} className={listClass}>
              <MenuIcon name="lock" /> Change password
            </Link>
            <Link prefetch={false} role="menuitem" href="/friends" onClick={() => setOpen(false)} className={listClass}>
              <MenuIcon name="friends" /> Find friends
            </Link>
            {isAdmin && (
              <Link prefetch={false} role="menuitem" href="/admin" onClick={() => setOpen(false)} className={listClass}>
                <MenuIcon name="admin" /> Admin panel
              </Link>
            )}
            <form action={logoutAction} onSubmit={() => setOpen(false)}>
              <LogoutButton />
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function NavLink({ href, active, children, compact, adminRoute }: {
  href: string; active: boolean; children: React.ReactNode; compact: boolean; adminRoute: boolean;
}) {
  return (
    <Link prefetch={false} href={href} aria-current={active ? "page" : undefined}
      className={`signed-control px-2.5 py-1.5 font-semibold sm:px-3 sm:py-2 ${compact ? "text-sm" : "text-sm"} ${
        adminRoute
          ? active ? "bg-[#f5b544] text-[#172033]" : "text-slate-200 hover:bg-slate-700 hover:text-white"
          : active ? "bg-[#dcecf7] text-[var(--signed-accent)]" : "text-[var(--signed-ink)] hover:bg-[#eaf4fb] hover:text-[var(--signed-accent)]"
      }`}>
      {children}
    </Link>
  );
}

export default function HeaderNav({ isAdmin, isLoggedIn, email, profile, logoutAction }: {
  isAdmin: boolean;
  isLoggedIn: boolean;
  email: string;
  profile: Profile | null;
  logoutAction: () => Promise<void>;
}) {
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
      <div className={`mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 ${workspace ? "py-2" : "py-2.5 sm:py-3"} sm:px-6`}>
        <Link prefetch={false} href="/challenges" aria-label="Mendloop challenges"
          className={`order-1 mr-auto inline-flex items-center gap-2 font-head font-extrabold ${adminRoute ? "text-white" : "text-[var(--signed-ink)]"} ${workspace ? "text-lg" : "text-xl"}`}>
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
        {isLoggedIn && (
          <>
            <nav aria-label="Primary" className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:order-2 sm:w-auto sm:overflow-visible">
              <NavLink href="/challenges" active={challenges} compact={workspace} adminRoute={adminRoute}>Challenges</NavLink>
              <NavLink href="/submissions" active={submissions} compact={workspace} adminRoute={adminRoute}>Submissions</NavLink>
              {isAdmin && <NavLink href="/admin" active={admin} compact={workspace} adminRoute={adminRoute}>Admin</NavLink>}
            </nav>
            <div className="order-2 sm:order-3">
              <ProfileMenu isAdmin={isAdmin} email={email} profile={profile}
                logoutAction={logoutAction} adminRoute={adminRoute} />
            </div>
          </>
        )}
      </div>
    </header>
  );
}
