import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export type OutboundEmail = {
  id: string;
  to_email: string;
  to_name: string | null;
  subject: string;
  body: string;
  provider_message_id: string | null;
  status: string;
  created_at: string;
};

export type SendEmailPayload = {
  to: string;
  toName?: string;
  subject: string;
  body: string;
  fromIdentity?: "info" | "themba";
  clientId?: string | null;
  inquiryId?: string | null;
};

export function useOutboundEmail() {
  const { session } = useAuth();
  const [history, setHistory] = useState<OutboundEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from("outbound_emails")
      .select("id, to_email, to_name, subject, body, provider_message_id, status, created_at")
      .order("created_at", { ascending: false })
      .limit(40);
    if (fetchError) {
      setError(fetchError.message);
      setHistory([]);
    } else {
      setHistory((data as OutboundEmail[]) ?? []);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const sendEmail = async (payload: SendEmailPayload) => {
    if (!session?.access_token) throw new Error("You must be signed in to send email.");
    setSending(true);
    try {
      const res = await fetch("/api/admin/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to send email");
      await fetchHistory();
      return data as { id?: string; to: string; subject: string };
    } finally {
      setSending(false);
    }
  };

  return { history, loading, sending, error, sendEmail, refetch: fetchHistory };
}
