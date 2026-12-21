import { supabase } from "@/lib/supabaseClient";

export type MyProfile = {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
};

/** Role from security-definer RPC, then direct profiles read. */
export async function fetchMyProfileRole(userId: string): Promise<string> {
  if (!supabase) return "customer";

  const { data: rpcRows, error: rpcError } = await supabase.rpc("get_my_profile");
  if (!rpcError && Array.isArray(rpcRows) && rpcRows.length > 0) {
    const row = rpcRows[0] as { role?: string };
    if (row.role) return row.role;
  }

  try {
    const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    const role = data?.role as string | undefined;
    return role && role.trim() ? role : "customer";
  } catch {
    return "customer";
  }
}

export async function upsertProfileNames(uid: string, name: string, email: string) {
  if (!supabase) return;
  try {
    await supabase.from("profiles").upsert({ id: uid, name, email }, { onConflict: "id" });
  } catch {
    /* non-fatal */
  }
}