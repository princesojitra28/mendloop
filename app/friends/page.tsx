import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import FriendsClient, { type FriendsSnapshot } from "./FriendsClient";

export default async function FriendsPage() {
  const db = await supabaseServer();
  const t0 = Date.now();
  const { data: claimsData } = await db.auth.getClaims();
  console.info(`[perf] friends.getClaims ${Date.now() - t0}ms`);
  if (!claimsData?.claims.sub) redirect("/login");

  const t1 = Date.now();
  const { data, error } = await db.rpc("get_friends_snapshot");
  console.info(`[perf] friends.get_friends_snapshot ${Date.now() - t1}ms`);
  if (error) throw new Error(error.message);
  if (!data || typeof data !== "object") throw new Error("Could not load friends.");

  return <FriendsClient initial={data as FriendsSnapshot} />;
}
