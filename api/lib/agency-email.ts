import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const STAFF_ROLES = new Set(["super_admin", "admin", "editor"]);

export const AGENCY_SENDERS = {
  info: {
    id: "info" as const,
    email: "info@fenixsites.co.za",
    fromName: "Fenix Sites",
    signOff: "Fenix Sites",
    title: "Cape Town digital agency",
  },
  themba: {
    id: "themba" as const,
    email: "themba@fenixsites.co.za",
    fromName: "Themba Sithole",
    signOff: "Themba Sithole",
    title: "Founder · Fenix Sites",
  },
};

export type AgencySenderId = keyof typeof AGENCY_SENDERS;

export type AgencyEmailInput = {
  to: string;
  toName?: string;
  subject: string;
  body: string;
  replyTo?: string;
  fromIdentity?: AgencySenderId | string;
  clientId?: string | null;
  inquiryId?: string | null;
};

export type AgencyEmailResult = {
  status: number;
  body: Record<string, unknown>;
};

const LOGO_URL = "https://www.fenixsites.co.za/fenix-logo.png";
const SITE_URL = "https://www.fenixsites.co.za";
const PHONE = "+27 62 334 7216";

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
      return `<p style="margin:0 0 16px;line-height:1.65;color:#1f1b16;font-size:15px;">${lines}</p>`;
    })
    .join("");
}

export function resolveAgencySender(
  identity?: string,
  fallbackEmail = "info@fenixsites.co.za",
  fallbackName = "Fenix Sites"
) {
  const key = String(identity || "info")
    .trim()
    .toLowerCase();
  if (key === "themba" || key === AGENCY_SENDERS.themba.email) {
    return AGENCY_SENDERS.themba;
  }
  if (key === "info" || key === AGENCY_SENDERS.info.email) {
    return AGENCY_SENDERS.info;
  }
  return {
    id: "info" as const,
    email: fallbackEmail,
    fromName: fallbackName,
    signOff: fallbackName,
    title: "Cape Town digital agency",
  };
}

/** Branded transactional HTML — logo, named sender, matching plain-text twin. */
export function buildAgencyEmailHtml(opts: {
  recipientName?: string;
  subject: string;
  body: string;
  sender: ReturnType<typeof resolveAgencySender>;
}) {
  const greeting = opts.recipientName
    ? `<p style="margin:0 0 16px;line-height:1.65;color:#1f1b16;font-size:15px;">Hi ${escapeHtml(opts.recipientName)},</p>`
    : "";
  const content = paragraphsToHtml(opts.body);
  const sender = opts.sender;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(opts.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#0b0b0a;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${escapeHtml(opts.subject)} — ${escapeHtml(sender.fromName)} at Fenix Sites
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0a;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf8;border-radius:10px;overflow:hidden;border:1px solid #2a241c;">
          <tr>
            <td style="background:#11110f;padding:22px 28px;border-bottom:1px solid #d4a01744;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="middle" style="width:52px;">
                    <img src="${LOGO_URL}" width="44" height="44" alt="Fenix Sites" style="display:block;border:0;outline:none;width:44px;height:44px;border-radius:8px;" />
                  </td>
                  <td valign="middle" style="padding-left:14px;">
                    <p style="margin:0;font-size:16px;font-weight:700;letter-spacing:-0.02em;color:#f3e7d1;">Fenix Sites</p>
                    <p style="margin:4px 0 0;font-size:12px;color:#d4a017;">${escapeHtml(sender.title)}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 28px 8px;background:#fffdf8;">
              ${greeting}
              ${content}
              <p style="margin:28px 0 0;line-height:1.65;color:#1f1b16;font-size:15px;">
                Kind regards,<br />
                <strong style="color:#11110f;">${escapeHtml(sender.signOff)}</strong><br />
                <span style="color:#6d6458;font-size:13px;">${escapeHtml(sender.title)}</span>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px 26px;background:#fffdf8;border-top:1px solid #efe6d6;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-size:12px;line-height:1.6;color:#7a6f61;">
                    <strong style="color:#5c5246;">Fenix Sites</strong><br />
                    <a href="mailto:${escapeHtml(sender.email)}" style="color:#9a7518;text-decoration:none;">${escapeHtml(sender.email)}</a>
                    &nbsp;·&nbsp;${PHONE}<br />
                    Hout Bay, Cape Town, South Africa<br />
                    <a href="${SITE_URL}" style="color:#9a7518;text-decoration:none;">www.fenixsites.co.za</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <p style="margin:18px 0 0;font-size:11px;line-height:1.5;color:#8a8276;max-width:560px;">
          You’re receiving this email from ${escapeHtml(sender.fromName)} at Fenix Sites because of a project conversation with our studio.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAgencyEmailText(opts: {
  recipientName?: string;
  body: string;
  sender: ReturnType<typeof resolveAgencySender>;
}) {
  return [
    opts.recipientName ? `Hi ${opts.recipientName},` : null,
    "",
    opts.body,
    "",
    "Kind regards,",
    opts.sender.signOff,
    opts.sender.title,
    "",
    `Fenix Sites · ${opts.sender.email} · ${PHONE}`,
    "Hout Bay, Cape Town, South Africa",
    SITE_URL,
  ]
    .filter((line) => line !== null)
    .join("\n");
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
  const sender = resolveAgencySender(
    input.fromIdentity,
    env.fromEmail || AGENCY_SENDERS.info.email,
    env.fromName || AGENCY_SENDERS.info.fromName
  );

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { status: 400, body: { error: "Enter a valid recipient email" } };
  }
  if (!subject || subject.length > 180) {
    return { status: 400, body: { error: "Subject is required (max 180 characters)" } };
  }
  if (!body || body.length > 20000) {
    return { status: 400, body: { error: "Message body is required (max 20,000 characters)" } };
  }

  const html = buildAgencyEmailHtml({ recipientName: toName, subject, body, sender });
  const text = buildAgencyEmailText({ recipientName: toName, body, sender });
  const replyTo = (input.replyTo || sender.email).trim();

  const resend = new Resend(resendApiKey);
  const { data, error } = await resend.emails.send({
    from: `${sender.fromName} <${sender.email}>`,
    to: toName ? [`${toName} <${to}>`] : [to],
    replyTo: [replyTo],
    subject,
    html,
    text,
    tags: [
      { name: "source", value: "admin" },
      { name: "category", value: "client" },
      { name: "sender", value: sender.id },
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
      from: sender.email,
      fromName: sender.fromName,
    },
  };
}
