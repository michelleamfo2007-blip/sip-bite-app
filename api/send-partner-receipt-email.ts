type PartnerReceiptBody = {
  email?: string;
  to?: string;
  name?: string;
  amount?: number;
  contributionTotal?: number;
  paidOn?: string;
  paymentMethod?: string;
  purpose?: string;
};

type AuthResult = { ok: true } | { ok: false; status: number; error: string };

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatCedi(amount: number) {
  return `GH₵${amount.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function ownerEmails(): Set<string> {
  return new Set(
    (process.env.SUPER_ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

async function requireSuperAdmin(req: { headers?: { authorization?: string } }): Promise<AuthResult> {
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

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "method_not_allowed" });
      return;
    }

    const gate = await requireSuperAdmin(req);
    if (gate.ok === false) {
      res.status(gate.status).json({ error: gate.error });
      return;
    }

    const payload = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) as PartnerReceiptBody | undefined;
    const recipient = (payload?.to || payload?.email || "").trim();
    const name = (payload?.name || "Partner").trim();
    const amount = Number(payload?.amount);
    const contributionTotal = Number(payload?.contributionTotal ?? 2200);
    const paidOn = (payload?.paidOn || "").trim();
    const paymentMethod = (payload?.paymentMethod || "").trim();
    const purpose =
      (payload?.purpose ||
        "shared partner costs for Sip & Bite — branding, banner, and getting the grill ready in Achimota").trim();

    if (!recipient || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: "email_and_amount_required" });
      return;
    }

    const apiKey = process.env.RESEND_API_KEY || "";
    const fromName = process.env.FROM_NAME || "Sip & Bite";
    const fromEmail = process.env.FROM_EMAIL || "hello@sipandbite.site";
    if (!apiKey) {
      res.status(200).json({ status: "skipped", reason: "resend_not_configured" });
      return;
    }

    const safeName = escapeHtml(name);
    const amountText = formatCedi(amount);
    const totalText = formatCedi(contributionTotal);
    const paidInFull = Math.abs(amount - contributionTotal) < 0.01;
    const paidLine = paidInFull
      ? `That's the full ${totalText} each of us is putting in, so you're fully paid up for this round.`
      : `We're tracking each partner's share toward ${totalText} for this round.`;

    const detailLines = [
      paidOn ? `Date received: ${paidOn}` : "",
      paymentMethod ? `Payment method: ${paymentMethod}` : "",
    ].filter(Boolean);

    const textBody = `Hi ${name},

Thank you — we've received your payment of ${amountText} as your partner contribution for Sip & Bite.

${paidLine} I've recorded it on my side with the rest of the partners.

This pool is for ${purpose}. We're keeping track of what comes in and what we spend it on so everything stays clear for all of us. I'll share updates as we place orders and move on the next steps.

${detailLines.length ? `${detailLines.join("\n")}\n\n` : ""}If you ever want a simple breakdown of how we're using the pooled money, just reply to this email.

Thanks for trusting the vision and putting your money in with the team — it really means a lot.

With appreciation,
Michelle
Sip & Bite · Achimota, Accra
053 785 8896
hello@sipandbite.site`;

    const detailHtml = detailLines
      .map((line) => `<p style="margin:8px 0 0;font-size:15px;line-height:1.6;color:#0B1F1A99">${escapeHtml(line)}</p>`)
      .join("");

    const html = `<!DOCTYPE html><html><body style="margin:0;background:#E7F0EA"><div style="max-width:560px;margin:0 auto;padding:48px 28px;font-family:Georgia,'Times New Roman',serif;color:#0B1F1A"><p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#C4892A">Partner</p><h1 style="margin:16px 0 0;font-weight:500;font-size:32px;line-height:1.15">Payment received — thank you.</h1><p style="margin:28px 0 0;font-size:17px;line-height:1.6">Hi ${safeName},</p><p style="margin:16px 0 0;font-size:17px;line-height:1.7">Thank you — we've received your payment of <strong>${escapeHtml(amountText)}</strong> as your partner contribution for Sip &amp; Bite.</p><p style="margin:16px 0 0;font-size:17px;line-height:1.7">${escapeHtml(paidLine)} I've recorded it with the rest of the partners.</p><p style="margin:16px 0 0;font-size:17px;line-height:1.7">This pool is for ${escapeHtml(purpose)}. I'll share updates as we place orders and launch.</p>${detailHtml}<p style="margin:24px 0 0;font-size:17px;line-height:1.7">If you want a breakdown of how we're using the pooled money, just reply to this email.</p><p style="margin:36px 0 0;font-size:17px;line-height:1.6">With appreciation,<br/>Michelle<br/>Sip &amp; Bite · Achimota</p><p style="margin:16px 0 0;font-family:Arial,sans-serif;font-size:14px;color:#0B1F1A99">053 785 8896 · hello@sipandbite.site</p></div></body></html>`;

    const from = fromEmail.includes("<") ? fromEmail : `${fromName} <${fromEmail}>`;
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        subject: "Payment received — thank you (Sip & Bite partner)",
        text: textBody,
        html,
      }),
    });

    if (!resp.ok) {
      const message = await resp.text().catch(() => "");
      res.status(500).json({ status: "error", code: resp.status, message });
      return;
    }

    res.status(200).json({ status: "sent" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err?.message || "Partner receipt failed." });
  }
}