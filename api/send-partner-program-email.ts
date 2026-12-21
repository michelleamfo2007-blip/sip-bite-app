import { escapeHtml, requireSuperAdmin } from "./super-admin-auth";

type ProgramEmailBody = {
  email?: string;
  to?: string;
  name?: string;
  subject?: string;
  message?: string;
};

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

    const payload = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) as ProgramEmailBody | undefined;
    const recipient = (payload?.to || payload?.email || "").trim();
    const name = (payload?.name || "there").trim();
    const subject = (payload?.subject || "Sip & Bite — tomorrow at 11 AM · we've got this 🎉").trim();
    const message = (payload?.message || "").trim();

    if (!recipient || !message) {
      res.status(400).json({ error: "email_and_message_required" });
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
    const safeMessage = escapeHtml(message).replaceAll("\n", "<br/>");
    const textBody = `Dear ${name},\n\n${message}\n\nAll the best — God be with us.\n\nWith love,\nMichelle\nSip & Bite · Achimota\n053 785 8896 · 025 633 1397`;

    const html = `<!DOCTYPE html><html><body style="margin:0;background:#E7F0EA"><div style="max-width:560px;margin:0 auto;padding:48px 28px;font-family:Georgia,'Times New Roman',serif;color:#0B1F1A"><p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#C4892A">Program · tomorrow</p><h1 style="margin:16px 0 0;font-weight:500;font-size:30px;line-height:1.2">All the best — God be with us 🙏🎉</h1><p style="margin:28px 0 0;font-size:17px;line-height:1.6">Hi ${safeName},</p><p style="margin:16px 0 0;font-size:17px;line-height:1.75">${safeMessage}</p><p style="margin:36px 0 0;font-size:17px;line-height:1.6">With love and faith,<br/>Michelle<br/>Sip &amp; Bite</p><p style="margin:12px 0 0;font-family:Arial,sans-serif;font-size:14px;color:#0B1F1A99">053 785 8896 · 025 633 1397 · Achimota</p></div></body></html>`;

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
        subject,
        text: textBody,
        html,
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      res.status(500).json({ status: "error", code: resp.status, message: errText });
      return;
    }

    res.status(200).json({ status: "sent" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err?.message || "Program email failed." });
  }
}