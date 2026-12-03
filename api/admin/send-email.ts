import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleAgencyEmailSend } from "../lib/agency-email";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const result = await handleAgencyEmailSend(req.headers.authorization, req.body ?? {}, {
    supabaseUrl: process.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL,
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    anonKey: process.env.VITE_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY,
    resendApiKey: process.env.RESEND_API_KEY,
    fromEmail: process.env.AGENCY_FROM_EMAIL ?? "info@fenixsites.co.za",
    fromName: process.env.AGENCY_FROM_NAME ?? "Fenix Sites",
  });

  return res.status(result.status).json(result.body);
}
