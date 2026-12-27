import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import FriendsClient, { type FriendsSnapshot } from "./FriendsClient";

export default async function FriendsPage() {
  const db = await supabaseServer();
  const { data: claimsData } = await db.auth.getClaims();
  if (!claimsData?.claims.sub) redirect("/login");

  const { data, error } = await db.rpc("get_friends_snapshot");
  if (error) throw new Error(error.message);
  if (!data || typeof data !== "object") throw new Error("Could not load friends.");

  return <FriendsClient initial={data as FriendsSnapshot} />;
}
