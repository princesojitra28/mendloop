"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  acceptFriendRequest,
  blockUser,
  cancelFriendRequest,
  declineFriendRequest,
  getFriendsSnapshot,
  removeFriend,
  searchFriends,
  sendFriendRequest,
  unblockUser,
  type FriendsSnapshot,
  type PublicFriend,
  type SearchResult,
} from "./actions";

export type { FriendsSnapshot };

type Tab = "search" | "friends" | "requests";

function fullName(friend: PublicFriend) {
  return [friend.first_name, friend.last_name].filter(Boolean).join(" ") || friend.username;
}

function initials(friend: PublicFriend) {
  return fullName(friend).split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function FriendCard({ friend, actions }: {
  friend: PublicFriend;
  actions: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-[#d6e2ec] bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--signed-accent)] font-head font-extrabold text-white">
          {initials(friend)}
        </span>
        <div className="min-w-0 flex-1">
          <Link prefetch={false} href={`/u/${friend.username}`} className="block truncate font-head font-extrabold text-[var(--signed-ink)] hover:underline">
            {fullName(friend)}
          </Link>
          <p className="truncate text-sm font-semibold text-[var(--signed-accent)]">@{friend.username}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--signed-muted)]">
            {friend.skill_level ?? "Skill level not set"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:shrink-0 sm:justify-end">{actions}</div>
    </li>
  );
}

function ActionButton({ children, onClick, disabled }: {
  children: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="signed-control border border-[#d6e2ec] bg-white px-3 py-2 text-sm font-semibold text-[var(--signed-ink)] hover:bg-[#eaf4fb] disabled:cursor-not-allowed disabled:opacity-60">
      {children}
    </button>
  );
}

export default function FriendsClient({ initial }: { initial: FriendsSnapshot }) {
  const [tab, setTab] = useState<Tab>("search");
  const [snapshot, setSnapshot] = useState(initial);
  const [prefix, setPrefix] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const value = prefix.trim();
    if (value.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      const result = await searchFriends(value);
      setResults(result.data ?? []);
      setMessage(result.error ?? "");
      setSearching(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [prefix]);

  async function refresh() {
    const updated = await getFriendsSnapshot();
    if (updated) setSnapshot(updated);
  }

  async function run(username: string, action: (username: string) => Promise<{ error?: string }>) {
    setBusy(username);
    const result = await action(username);
    setMessage(result.error ?? "");
    setBusy(null);
    if (!result.error) await refresh();
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "search", label: "Search" },
    { key: "friends", label: "Friends" },
    { key: "requests", label: "Requests" },
  ];

  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link prefetch={false} href="/challenges"
          className="-ml-3 inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Link>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--signed-accent)]">Community</p>
        <h1 className="mt-2 font-head text-3xl font-extrabold text-[var(--signed-ink)]">Find friends</h1>
        <p className="mt-3 text-lg text-[var(--signed-muted)]">Search for Mendloop users and manage your requests.</p>

        {message && (
          <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {message}
          </p>
        )}

        <div className="mt-7 flex gap-2 border-b border-[#d6e2ec]">
          {tabs.map((item) => (
            <button key={item.key} type="button" onClick={() => setTab(item.key)}
              aria-pressed={tab === item.key}
              className={`border-b-2 px-4 py-3 text-sm font-semibold ${
                tab === item.key
                  ? "border-[var(--signed-accent)] text-[var(--signed-accent)]"
                  : "border-transparent text-[var(--signed-muted)] hover:text-[var(--signed-ink)]"
              }`}>
              {item.label}
            </button>
          ))}
        </div>

        {tab === "search" && (
          <section className="mt-6">
            <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
              Search by username or name
              <input value={prefix} onChange={(event) => setPrefix(event.currentTarget.value)}
                placeholder="Type at least 2 characters"
                className="field signed-control w-full" />
            </label>
            {prefix.trim().length > 0 && prefix.trim().length < 2 && (
              <p className="mt-2 text-sm text-[var(--signed-muted)]">Enter at least 2 characters.</p>
            )}
            {searching && <p role="status" className="mt-4 text-sm text-[var(--signed-muted)]">Searching...</p>}
            {!searching && prefix.trim().length >= 2 && results.length === 0 && (
              <p className="mt-4 text-sm text-[var(--signed-muted)]">No users found.</p>
            )}
            <ul className="mt-5 grid gap-3">
              {results.map((friend) => (
                <FriendCard key={friend.username} friend={friend} actions={
                  <>
                    {friend.relationship_status === "accepted" && (
                      <span className="px-3 py-2 text-sm font-semibold text-emerald-700">Friends</span>
                    )}
                    {friend.relationship_status === "pending" && friend.request_direction === "outgoing" && (
                      <ActionButton disabled={busy === friend.username}
                        onClick={() => run(friend.username, cancelFriendRequest)}>Cancel</ActionButton>
                    )}
                    {friend.relationship_status === "pending" && friend.request_direction === "incoming" && (
                      <>
                        <ActionButton disabled={busy === friend.username}
                          onClick={() => run(friend.username, acceptFriendRequest)}>Accept</ActionButton>
                        <ActionButton disabled={busy === friend.username}
                          onClick={() => run(friend.username, declineFriendRequest)}>Decline</ActionButton>
                      </>
                    )}
                    {!friend.relationship_status && (
                      <ActionButton disabled={busy === friend.username}
                        onClick={() => run(friend.username, sendFriendRequest)}>Send request</ActionButton>
                    )}
                    <ActionButton disabled={busy === friend.username}
                      onClick={() => run(friend.username, blockUser)}>Block</ActionButton>
                  </>
                } />
              ))}
            </ul>
          </section>
        )}

        {tab === "friends" && (
          <section className="mt-6">
            <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">Friends</h2>
            {snapshot.friends.length === 0 && (
              <p className="mt-3 text-sm text-[var(--signed-muted)]">No accepted friends yet.</p>
            )}
            <ul className="mt-4 grid gap-3">
              {snapshot.friends.map((friend) => (
                <FriendCard key={friend.username} friend={friend} actions={
                  <>
                    <ActionButton disabled={busy === friend.username}
                      onClick={() => run(friend.username, removeFriend)}>Remove</ActionButton>
                    <ActionButton disabled={busy === friend.username}
                      onClick={() => run(friend.username, blockUser)}>Block</ActionButton>
                  </>
                } />
              ))}
            </ul>
            {snapshot.blocked.length > 0 && (
              <div className="mt-8">
                <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">Blocked</h2>
                <ul className="mt-4 grid gap-3">
                  {snapshot.blocked.map((friend) => (
                    <FriendCard key={friend.username} friend={friend} actions={
                      <ActionButton disabled={busy === friend.username}
                        onClick={() => run(friend.username, unblockUser)}>Unblock</ActionButton>
                    } />
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {tab === "requests" && (
          <section className="mt-6 grid gap-8">
            <div>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">Incoming</h2>
              {snapshot.incoming.length === 0 && (
                <p className="mt-3 text-sm text-[var(--signed-muted)]">No incoming requests.</p>
              )}
              <ul className="mt-4 grid gap-3">
                {snapshot.incoming.map((friend) => (
                  <FriendCard key={friend.username} friend={friend} actions={
                    <>
                      <ActionButton disabled={busy === friend.username}
                        onClick={() => run(friend.username, acceptFriendRequest)}>Accept</ActionButton>
                      <ActionButton disabled={busy === friend.username}
                        onClick={() => run(friend.username, declineFriendRequest)}>Decline</ActionButton>
                    </>
                  } />
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-head text-xl font-extrabold text-[var(--signed-ink)]">Outgoing</h2>
              {snapshot.outgoing.length === 0 && (
                <p className="mt-3 text-sm text-[var(--signed-muted)]">No outgoing requests.</p>
              )}
              <ul className="mt-4 grid gap-3">
                {snapshot.outgoing.map((friend) => (
                  <FriendCard key={friend.username} friend={friend} actions={
                    <ActionButton disabled={busy === friend.username}
                      onClick={() => run(friend.username, cancelFriendRequest)}>Cancel</ActionButton>
                  } />
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
