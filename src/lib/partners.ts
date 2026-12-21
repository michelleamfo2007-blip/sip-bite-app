function parseResendMessage(message?: string) {
  if (!message) return undefined;
  try {
    const outer = JSON.parse(message) as { message?: string };
    if (outer.message) {
      try {
        const inner = JSON.parse(outer.message) as { message?: string };
        if (inner.message) return inner.message;
      } catch {
        return outer.message;
      }
    }
  } catch {
    return message;
  }
  return message;
}

function friendlyEmailError(status: number, code?: string, message?: string) {
  const resend = parseResendMessage(message);
  if (resend) return resend;
  if (code === "sign_in_required" || code === "invalid_session") {
    return "Sign in again on sipandbite.site, then retry. Your session may have expired.";
  }
  if (code === "super_admin_required") {
    return "Only the owner account can send these emails. Set your profile role to super_admin in Supabase.";
  }
  if (status === 403) return "You are not allowed to send this email. Use the owner / super-admin account.";
  if (status === 401) return "Sign in again, then try sending once more.";
  if (message) return message;
  return "Could not send the email.";
}

async function postPartnerApi(
  path: string,
  payload: object,
  accessToken?: string | null,
  emptyMessage = "Could not send the email.",
) {
  if (!accessToken) {
    throw new Error("Sign in on sipandbite.site first, then send again.");
  }

  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const raw = await response.text();
  let data: { error?: string; message?: string; status?: string; reason?: string } = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    if (!response.ok) {
      throw new Error(raw?.slice(0, 200) || emptyMessage);
    }
  }
  if (!response.ok) {
    throw new Error(friendlyEmailError(response.status, data?.error, data?.message || raw?.slice(0, 200)));
  }
  if (data?.status === "skipped") {
    throw new Error(
      "Resend is not configured. In Vercel, set RESEND_API_KEY and FROM_EMAIL=hello@sipandbite.site for Production.",
    );
  }
  return data;
}

export type PartnerReceiptPayload = {
  email: string;
  name: string;
  amount: number;
  contributionTotal?: number;
  paidOn?: string;
  paymentMethod?: string;
  purpose?: string;
};

export async function sendPartnerReceipt(payload: PartnerReceiptPayload, accessToken?: string | null) {
  return postPartnerApi("/api/send-partner-receipt-email", payload, accessToken, "Could not send the partner receipt.");
}

export type PartnerProgramPayload = {
  email: string;
  name: string;
  subject: string;
  message: string;
};

export async function sendPartnerProgramEmail(payload: PartnerProgramPayload, accessToken?: string | null) {
  return postPartnerApi("/api/send-partner-program-email", payload, accessToken, "Could not send the program email.");
}

export const DEFAULT_PROGRAM_SUBJECT = "Sip & Bite — tomorrow at 11 AM · we've got this 🎉";

export const DEFAULT_PROGRAM_MESSAGE = `The program is tomorrow — Thursday, 24 December. We're so close now! 🙌

Please be at Ghud Park (Accra Mall) by 11:00 AM so we can start together and hit the ground running. If you're running late or can't make it, reply to this email so we know.

All the best to each of you — God be with us as we step into this. Let's make it a great day for Sip & Bite. Hurray! 🎉✨

Thank you for believing in this and for showing up. See you tomorrow.`;