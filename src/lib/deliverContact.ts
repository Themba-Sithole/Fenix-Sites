import type { InquiryInsert } from "./types/database";

// Both existing delivery channels are independent: a database outage must not
// prevent email delivery, and an email outage must not discard a saved inquiry.
export async function deliverContact(
  payload: InquiryInsert,
  saveInquiry: (payload: InquiryInsert, signal: AbortSignal) => Promise<{ error: string | null }>,
  send: typeof fetch = fetch,
  timeoutMs = 12000,
) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error("Contact delivery timed out"));
    }, timeoutMs);
  });
  try {
    const results = await Promise.allSettled([
      Promise.race([
        Promise.resolve().then(async () => {
          const result = await saveInquiry(payload, controller.signal);
          if (result.error) throw new Error(result.error);
        }),
        timeout,
      ]),
      Promise.race([
        Promise.resolve().then(async () => {
          const response = await send("https://formspree.io/f/mgvqqopy", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              ...payload,
              _replyto: payload.email,
              _subject: `New Contact Form Submission from ${payload.name}`,
            }),
          });
          if (!response.ok) throw new Error("Email delivery failed");
        }),
        timeout,
      ]),
    ]);
    if (results.every((result) => result.status === "rejected")) {
      throw new Error("Unable to deliver your message. Please try again or email us directly.");
    }
    return {
      savedToDashboard: results[0].status === "fulfilled",
      receivedByFormspree: results[1].status === "fulfilled",
    };
  } finally {
    clearTimeout(timer);
  }
}
