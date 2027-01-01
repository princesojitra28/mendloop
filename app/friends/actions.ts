"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase";

export type PublicFriend = {
  username: string;
  first_name: string | null;
  last_name: string | null;
  skill_level: string | null;
};

export type SearchResult = PublicFriend & {
  relationship_status: string | null;
  request_direction: string | null;
};

export type FriendsSnapshot = {
  friends: PublicFriend[];
  incoming: PublicFriend[];
  outgoing: PublicFriend[];
  blocked: PublicFriend[];
};

function errorMessage(error: { message?: string } | null) {
  return error?.message ?? "Could not complete that request.";
}

export async function getFriendsSnapshot(): Promise<FriendsSnapshot | null> {
  const db = await supabaseServer();
  const t0 = Date.now();
  const { data, error } = await db.rpc("get_friends_snapshot");
  console.info(`[perf] friendsAction.get_friends_snapshot ${Date.now() - t0}ms`);
  if (error) return null;
  return data as FriendsSnapshot;
}

export async function searchFriends(prefix: string): Promise<{ data?: SearchResult[]; error?: string }> {
  if (prefix.trim().length < 2) return { data: [] };
  const db = await supabaseServer();
  const t0 = Date.now();
  const { data, error } = await db.rpc("search_friends", { p_prefix: prefix });
  console.info(`[perf] friendsAction.search_friends ${Date.now() - t0}ms`);
  if (error) return { error: errorMessage(error) };
  return { data: (data ?? []) as SearchResult[] };
}

async function friendAction(functionName: string, username: string) {
  const db = await supabaseServer();
  const t0 = Date.now();
  const { error } = await db.rpc(functionName, { p_username: username });
  console.info(`[perf] friendsAction.${functionName} ${Date.now() - t0}ms`);
  if (error) return { error: errorMessage(error) };
  revalidatePath("/friends");
  return {};
}

export async function sendFriendRequest(username: string) {
  return friendAction("send_friend_request", username);
}

export async function cancelFriendRequest(username: string) {
  return friendAction("cancel_friend_request", username);
}

export async function acceptFriendRequest(username: string) {
  return friendAction("accept_friend_request", username);
}

export async function declineFriendRequest(username: string) {
  return friendAction("decline_friend_request", username);
}

export async function removeFriend(username: string) {
  return friendAction("remove_friend", username);
}

export async function blockUser(username: string) {
  return friendAction("block_user", username);
}

export async function unblockUser(username: string) {
  return friendAction("unblock_user", username);
}
