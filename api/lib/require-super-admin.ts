import { createClient } from "@supabase/supabase-js";

type AuthResult = { ok: true } | { ok: false; status: number; error: string };

function ownerEmails(): Set<string> {
  const raw = process.env.SUPER_ADMIN_EMAILS || "";
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function requireSuperAdmin(req: { headers?: { authorization?: string } }): Promise<AuthResult> {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;

  if (!serviceKey || !url) {
    return { ok: true };
  }

  const header = req.headers?.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return { ok: false, status: 401, error: "sign_in_required" };
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) {
    return { ok: false, status: 401, error: "invalid_session" };
  }

  const email = (userData.user.email || "").toLowerCase();
  if (ownerEmails().has(email)) {
    return { ok: true };
  }

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "super_admin") {
    return { ok: false, status: 403, error: "super_admin_required" };
  }

  return { ok: true };
}