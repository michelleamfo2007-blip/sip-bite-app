export type PartnerReceiptPayload = {
  email: string;
  name: string;
  amount: number;
  contributionTotal?: number;
  paidOn?: string;
  paymentMethod?: string;
  purpose?: string;
};

function friendlyEmailError(status: number, code?: string, message?: string) {
  if (code === "sign_in_required" || code === "invalid_session") {
    return "Sign in again on sipandbite.site, then retry. Your session may have expired.";
  }
  if (code === "super_admin_required") {
    return "Only the owner account can send partner receipts. In Supabase, set your profile role to super_admin, or add your email to SUPER_ADMIN_EMAILS in Vercel.";
  }
  if (message?.includes("resend_not_configured") || code === "resend_not_configured") {
    return "Email is not set up on the server. Add RESEND_API_KEY in Vercel → Environment Variables (Production).";
  }
  if (status === 403) return "You are not allowed to send this email. Use the owner / super-admin account.";
  if (status === 401) return "Sign in again, then try sending once more.";
  if (message) return message;
  return "Could not send the partner receipt.";
}

export async function sendPartnerReceipt(payload: PartnerReceiptPayload, accessToken?: string | null) {
  if (!accessToken) {
    throw new Error("Sign in on sipandbite.site first, then send the receipt again.");
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  headers.Authorization = `Bearer ${accessToken}`;

  const response = await fetch("/api/send-partner-receipt-email", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const raw = await response.text();
  let data: { error?: string; message?: string; status?: string; reason?: string } = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    if (!response.ok) {
      throw new Error(raw?.slice(0, 200) || "Could not send the partner receipt.");
    }
  }
  if (!response.ok) {
    throw new Error(friendlyEmailError(response.status, data?.error, data?.message || raw?.slice(0, 200)));
  }
  if (data?.status === "skipped") {
    throw new Error(
      "Resend is not configured. In Vercel, set RESEND_API_KEY and FROM_EMAIL=hello@sipandbite.site for Production, then redeploy.",
    );
  }
  return data;
}