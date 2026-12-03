const { handleAgencyEmailSend } = require("../lib/agency-email");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const result = await handleAgencyEmailSend(req.headers.authorization, req.body || {}, {
      supabaseUrl: process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL,
      anonKey: process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY,
      resendApiKey: process.env.RESEND_API_KEY,
      fromEmail: process.env.AGENCY_FROM_EMAIL || "info@fenixsites.co.za",
      fromName: process.env.AGENCY_FROM_NAME || "Fenix Sites",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("send-email failed:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to send email",
    });
  }
};
