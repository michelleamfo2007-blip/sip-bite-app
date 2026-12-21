export type AuthResult = { ok: true } | { ok: false; status: number; error: string };

function ownerEmails(): Set<string> {
  return new Set(
    (process.env.SUPER_ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function requireSuperAdmin(req: { headers?: { authorization?: string } }): Promise<AuthResult> {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");

  if (!serviceKey || !url) {
    return { ok: true };
  }

  const header = req.headers?.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return { ok: false, status: 401, error: "sign_in_required" };
  }

  const userRes = await fetch(`${url}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: serviceKey,
    },
  });

  if (!userRes.ok) {
    return { ok: false, status: 401, error: "invalid_session" };
  }

  const user = (await userRes.json()) as { id?: string; email?: string };
  const email = (user.email || "").toLowerCase();
  if (email && ownerEmails().has(email)) {
    return { ok: true };
  }

  if (!user.id) {
    return { ok: false, status: 401, error: "invalid_session" };
  }

  const profileRes = await fetch(
    `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`,
    {
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
    },
  );

  if (!profileRes.ok) {
    return { ok: false, status: 403, error: "super_admin_required" };
  }

  const rows = (await profileRes.json()) as { role?: string }[];
  const role = rows?.[0]?.role;
  if (role !== "super_admin") {
    return { ok: false, status: 403, error: "super_admin_required" };
  }

  return { ok: true };
}

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}