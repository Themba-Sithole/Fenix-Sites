import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, Send, CheckCircle2 } from "lucide-react";
import { useClients } from "../../hooks/useClients";
import { useOutboundEmail } from "../../hooks/useOutboundEmail";
import { brand } from "../../lib/brand";
import {
  AdminPage,
  AdminPageHeader,
  AdminSpinner,
  adminCardClass,
  adminFieldClass,
  adminTextareaClass,
  adminBtnPrimaryClass,
  adminBtnOutlineClass,
} from "../../components/admin/AdminFormField";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

const TEMPLATES: { id: string; label: string; subject: string; body: string }[] = [
  {
    id: "quote",
    label: "Project quote follow-up",
    subject: "Your Fenix Sites project quote",
    body: "Thank you for reaching out about your project.\n\nI’ve reviewed what you shared and prepared next steps so we can move forward with a clear scope and timeline.\n\nWould you be available for a short call this week to confirm requirements?",
  },
  {
    id: "update",
    label: "Project update",
    subject: "Project update from Fenix Sites",
    body: "I wanted to share a quick update on your project.\n\nWe are currently progressing through the next milestone and will send a preview as soon as it is ready for your review.\n\nIf anything has changed on your side, reply to this email and I’ll adjust the plan.",
  },
  {
    id: "welcome",
    label: "Welcome / kickoff",
    subject: "Welcome — let’s get started",
    body: "Great to have you with Fenix Sites.\n\nTo kick things off, please reply with:\n1) Brand assets (logo, colours, fonts if you have them)\n2) Examples of sites you like\n3) Your preferred launch window\n\nOnce I have those, I’ll confirm the schedule and first deliverable.",
  },
];

export function AdminEmailPage() {
  const [params] = useSearchParams();
  const { clients } = useClients();
  const { history, loading, sending, error, sendEmail } = useOutboundEmail();

  const [to, setTo] = useState(params.get("to") ?? "");
  const [toName, setToName] = useState(params.get("name") ?? "");
  const [subject, setSubject] = useState(params.get("subject") ?? "");
  const [body, setBody] = useState(params.get("body") ?? "");
  const [fromIdentity, setFromIdentity] = useState<"info" | "themba">(
    params.get("from") === "themba" ? "themba" : "info"
  );
  const [clientId, setClientId] = useState<string>("");
  const [inquiryId] = useState(params.get("inquiry") ?? "");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");

  const fromLabel =
    fromIdentity === "themba"
      ? "Themba Sithole <themba@fenixsites.co.za>"
      : `Fenix Sites <${brand.email}>`;

  const clientsWithEmail = useMemo(
    () => clients.filter((c) => Boolean(c.email)),
    [clients]
  );

  const applyTemplate = (id: string) => {
    const t = TEMPLATES.find((item) => item.id === id);
    if (!t) return;
    setSubject(t.subject);
    setBody(t.body);
  };

  const onPickClient = (id: string) => {
    setClientId(id);
    const client = clients.find((c) => c.id === id);
    if (!client?.email) return;
    setTo(client.email);
    setToName(client.name);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("idle");
    setStatusMsg("");
    try {
      await sendEmail({
        to,
        toName: toName || undefined,
        subject,
        body,
        fromIdentity,
        clientId: clientId || null,
        inquiryId: inquiryId || null,
      });
      setStatus("success");
      setStatusMsg(`Sent to ${to} from ${fromLabel}`);
      setBody("");
      setSubject("");
    } catch (err) {
      setStatus("error");
      setStatusMsg(err instanceof Error ? err.message : "Send failed");
    }
  };

  if (loading) return <AdminSpinner />;

  return (
    <AdminPage>
      <AdminPageHeader
        title="Client email"
        description={
          <>
            Send as <span className="text-[#f6c34f]">Fenix Sites</span> or{" "}
            <span className="text-[#f6c34f]">Themba Sithole</span> with logo branding. Domain is
            authenticated via Resend (SPF/DKIM/DMARC).
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={submit} className={`${adminCardClass} p-5 space-y-4`}>
          <div className="rounded-md border border-[rgba(212,160,23,0.2)] bg-[rgba(212,160,23,0.06)] p-3 text-sm text-gray-300">
            Sends as a branded HTML email with the Fenix logo, your chosen From name, and a matching
            plain-text version. Keep subjects clear and personal — that helps inbox placement.
          </div>

          <div>
            <Label className="text-gray-300">Send as *</Label>
            <Select
              value={fromIdentity}
              onValueChange={(value) => setFromIdentity(value as "info" | "themba")}
            >
              <SelectTrigger className={`mt-1 ${adminFieldClass}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="info">Fenix Sites · info@fenixsites.co.za</SelectItem>
                <SelectItem value="themba">Themba Sithole · themba@fenixsites.co.za</SelectItem>
              </SelectContent>
            </Select>
            <p className="mt-2 text-xs text-gray-500">
              Recipients see <span className="text-amber-100">{fromLabel}</span>. Replies return to the
              same address.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-gray-300">Load client</Label>
              <Select value={clientId || undefined} onValueChange={onPickClient}>
                <SelectTrigger className={`mt-1 ${adminFieldClass}`}>
                  <SelectValue placeholder="Select a client…" />
                </SelectTrigger>
                <SelectContent>
                  {clientsWithEmail.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name} · {client.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-300">Template</Label>
              <Select onValueChange={applyTemplate}>
                <SelectTrigger className={`mt-1 ${adminFieldClass}`}>
                  <SelectValue placeholder="Start from a template…" />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATES.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-gray-300">To email *</Label>
              <Input
                type="email"
                required
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className={`mt-1 ${adminFieldClass}`}
                placeholder="client@business.com"
              />
            </div>
            <div>
              <Label className="text-gray-300">Recipient name</Label>
              <Input
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                className={`mt-1 ${adminFieldClass}`}
                placeholder="Optional greeting name"
              />
            </div>
          </div>

          <div>
            <Label className="text-gray-300">Subject *</Label>
            <Input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={`mt-1 ${adminFieldClass}`}
              maxLength={180}
            />
          </div>

          <div>
            <Label className="text-gray-300">Message *</Label>
            <Textarea
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={`mt-1 min-h-[220px] ${adminTextareaClass}`}
              placeholder="Write a clear, personal message…"
            />
            <p className="mt-2 text-xs text-gray-500">
              Logo header and signature are added automatically for {fromLabel}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={sending} className={adminBtnPrimaryClass}>
              <Send className="w-4 h-4 mr-2" />
              {sending ? "Sending…" : "Send email"}
            </Button>
            <Button
              type="button"
              className={adminBtnOutlineClass}
              onClick={() => {
                setTo("");
                setToName("");
                setSubject("");
                setBody("");
                setClientId("");
                setStatus("idle");
              }}
            >
              Clear
            </Button>
            {status === "success" && (
              <span className="inline-flex items-center gap-1 text-sm text-emerald-300">
                <CheckCircle2 className="w-4 h-4" /> {statusMsg}
              </span>
            )}
            {status === "error" && <span className="text-sm text-red-300">{statusMsg}</span>}
          </div>
        </form>

        <aside className={`${adminCardClass} p-5`}>
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-4 h-4 text-[#d4a017]" />
            <h2 className="text-sm uppercase tracking-[0.16em] text-[#d4a017]">Recent sends</h2>
          </div>
          {error && <p className="text-sm text-red-300 mb-3">{error}</p>}
          {!history.length && (
            <p className="text-sm text-gray-400">No outbound emails logged yet.</p>
          )}
          <ul className="space-y-3 max-h-[560px] overflow-auto pr-1">
            {history.map((item) => (
              <li key={item.id} className="border-b border-white/5 pb-3">
                <p className="text-sm text-white">{item.subject}</p>
                <p className="text-xs text-gray-400 mt-1">
                  To {item.to_name ? `${item.to_name} · ` : ""}
                  {item.to_email}
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </AdminPage>
  );
}
