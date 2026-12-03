import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const STAFF_ROLES = new Set(["super_admin", "admin", "editor"]);

export type AgencyEmailInput = {
  to: string;
  toName?: string;
  subject: string;
  body: string;
  replyTo?: string;
  clientId?: string | null;
  inquiryId?: string | null;
};

export type AgencyEmailResult = {
  status: number;
  body: Record<string, unknown>;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paragraphsToHtml(body: string) {
  return body
    .split(/\n{2,}/)
    .map((block) => {
      const lines = escapeHtml(block.trim()).replace(/\n/g, "<br />");
      return `<p style="margin:0 0 16px;line-height:1.6;color:#2a241c;">${lines}</p>`;
    })
    .join("");
}

/** Branded transactional HTML — plain text body is wrapped professionally. */
export function buildAgencyEmailHtml(opts: {
  recipientName?: string;
  subject: string;
  body: string;
}) {
  const greeting = opts.recipientName
    ? `<p style="margin:0 0 16px;line-height:1.6;color:#2a241c;">Hi ${escapeHtml(opts.recipientName)},</p>`
    : "";
  const content = paragraphsToHtml(opts.body);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(opts.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f0e8;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f0e8;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf8;border:1px solid #e6dcc8;border-radius:4px;overflow:hidden;">
          <tr>
            <td style="background:#1a1510;padding:22px 28px;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d4a017;">Fenix Sites</p>
              <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#cbbfa8;">Cape Town digital agency</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${greeting}
              ${content}
              <p style="margin:28px 0 0;line-height:1.6;color:#2a241c;">Kind regards,<br /><strong>Fenix Sites</strong></p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px 24px;border-top:1px solid #efe6d6;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.55;color:#7a6f61;">
              <strong style="color:#5c5246;">Fenix Sites</strong><br />
              info@fenixsites.co.za · +27 62 334 7216<br />
              Hout Bay, Cape Town · <a href="https://www.fenixsites.co.za" style="color:#9a7518;text-decoration:none;">fenixsites.co.za</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function handleAgencyEmailSend(
  authHeader: string | undefined,
  input: AgencyEmailInput,
  env: {
    supabaseUrl?: string;
    serviceKey?: string;
    anonKey?: string;
    resendApiKey?: string;
    fromEmail?: string;
    fromName?: string;
  }
): Promise<AgencyEmailResult> {
  const { supabaseUrl, serviceKey, anonKey, resendApiKey } = env;
  const fromEmail = (env.fromEmail || "info@fenixsites.co.za").trim();
  const fromName = (env.fromName || "Fenix Sites").trim();

  if (!supabaseUrl || !serviceKey || !anonKey) {
    return { status: 500, body: { error: "Server configuration missing" } };
  }
  if (!resendApiKey) {
    return {
      status: 503,
      body: {
        error:
          "Email sending is not configured. Add RESEND_API_KEY and verify fenixsites.co.za in Resend.",
      },
    };
  }
  if (!authHeader?.startsWith("Bearer ")) {
    return { status: 401, body: { error: "Unauthorized" } };
  }

  const token = authHeader.slice(7);
  const userClient = createClient(supabaseUrl, anonKey);
  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser(token);
  if (authError || !user) {
    return { status: 401, body: { error: "Invalid session" } };
  }

  const adminClient = createClient(supabaseUrl, serviceKey);
  const { data: profile } = await adminClient
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile || !STAFF_ROLES.has(profile.role)) {
    return { status: 403, body: { error: "Not allowed to send client email" } };
  }

  const to = String(input.to || "")
    .trim()
    .toLowerCase();
  const subject = String(input.subject || "").trim();
  const body = String(input.body || "").trim();
  const toName = String(input.toName || "").trim() || undefined;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { status: 400, body: { error: "Enter a valid recipient email" } };
  }
  if (!subject || subject.length > 180) {
    return { status: 400, body: { error: "Subject is required (max 180 characters)" } };
  }
  if (!body || body.length > 20000) {
    return { status: 400, body: { error: "Message body is required (max 20,000 characters)" } };
  }

  const html = buildAgencyEmailHtml({ recipientName: toName, subject, body });
  const text = [
    toName ? `Hi ${toName},` : null,
    "",
    body,
    "",
    "Kind regards,",
    "Fenix Sites",
    "info@fenixsites.co.za · +27 62 334 7216",
    "https://www.fenixsites.co.za",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const resend = new Resend(resendApiKey);
  const replyTo = (input.replyTo || fromEmail).trim();

  const { data, error } = await resend.emails.send({
    from: `${fromName} <${fromEmail}>`,
    to: toName ? [`${toName} <${to}>`] : [to],
    replyTo: [replyTo],
    subject,
    html,
    text,
    headers: {
      "X-Entity-Ref-ID": `fenix-${Date.now()}`,
    },
    tags: [
      { name: "source", value: "admin" },
      { name: "category", value: "client" },
    ],
  });

  if (error) {
    return { status: 502, body: { error: error.message || "Failed to send email" } };
  }

  const messageId = data?.id ?? null;
  await adminClient.from("outbound_emails").insert({
    to_email: to,
    to_name: toName ?? null,
    subject,
    body,
    provider_message_id: messageId,
    sent_by: user.id,
    client_id: input.clientId || null,
    inquiry_id: input.inquiryId || null,
    status: "sent",
  });

  return {
    status: 200,
    body: {
      id: messageId,
      to,
      subject,
      from: fromEmail,
    },
  };
}
