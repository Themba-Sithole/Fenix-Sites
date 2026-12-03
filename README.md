# Fenix Sites Agency Website

Public marketing site and admin dashboard for **Fenix Sites** (Cape Town digital agency).

**Live origin:** https://www.fenixsites.co.za

## Stack

- Vite + React + TypeScript
- Public SPA: `src/pages/FenixPublicSite.tsx`
- Admin: `/admin/*` with Supabase auth/roles
- SEO prerender: `npm run build` → `scripts/generate-seo.mjs`
- Contact: Supabase inquiries + Formspree (`src/lib/deliverContact.ts`)
- Ask Fenix chat: `/api/chat` + Groq (optional)

## Local development

```bash
npm i
cp .env.example .env   # fill values
npm run dev            # http://localhost:3000
```

### Fenix assistant

Set `GROQ_API_KEY` as a server-side Production environment variable in Vercel (never a `VITE_` variable). Optionally set `GROQ_MODEL` to a supported Groq model. Redeploy after changing environment variables. The public assistant falls back to the local service guide if the provider is unavailable. Run `node scripts/test-chat.mjs` for mocked API and fallback checks.

The sitemap URL is available at `https://fenixsites.co.za/sitemap.xml` for submission to Google Search Console.

## Production checklist

1. **DNS / domain** — point `www.fenixsites.co.za` (and apex redirect) to Vercel.
2. **Email** — Cloudflare Email Routing already forwards `info@` and `themba@fenixsites.co.za`.
3. **Vercel env**
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server / setup scripts only)
   - `GROQ_API_KEY` (+ optional `GROQ_MODEL`) for Ask Fenix
   - `RESEND_API_KEY`, `AGENCY_FROM_EMAIL`, `AGENCY_FROM_NAME` for admin outbound email
   - Optional: `VITE_GA_MEASUREMENT_ID`, `VITE_PHOENIX_SCENE_URL`
4. **Database** — run migrations / `npm run setup:db` as documented in scripts; bootstrap admin with `npm run setup:admin`.
5. **Formspree** — keep form `mgvqqopy` active and recipients current.
6. **Build** — `npm run build` (runs Vite + SEO HTML + sitemap).
7. **Verify** — `npm run test:seo`; open `/privacy`, `/terms`, `/contact`, `/portfolio`, and a nonsense URL (should 404 in the SPA).
8. **Analytics** — enable Vercel Web Analytics in the project dashboard and/or set `VITE_GA_MEASUREMENT_ID`.

## Scripts

| Command | Purpose |
|--------|---------|
| `npm run dev` | Local Vite server |
| `npm run build` | Production build + SEO pages |
| `npm run preview` | Preview `build/` |
| `npm run test:seo` | Validate prerendered SEO HTML |
| `npm run setup:admin` | Create admin user |
| `npm run setup:db` | Apply database setup |

## Contact delivery

Each enquiry is sent independently to Supabase (`inquiries`) and Formspree. Success means at least one channel accepted the payload. See `src/lib/deliverContact.ts`.

## Business email (`info@` / `themba@`)

**Receive:** Cloudflare Email Routing already has `info@fenixsites.co.za` and `themba@fenixsites.co.za` enabled.

**Send (admin):** Resend transactional API from `/admin/email`.

1. Resend → Domains → verify `fenixsites.co.za` (SPF via `send.` + DKIM + DMARC).
2. Set `RESEND_API_KEY` on Vercel (`AGENCY_FROM_EMAIL=info@fenixsites.co.za`, `AGENCY_FROM_NAME=Fenix Sites`).
3. Run migration `supabase/migrations/005_outbound_emails.sql`.
4. Send from Admin → Email as `Fenix Sites <info@…>` or `Themba Sithole <themba@…>` — branded HTML with logo.
5. Keep click/open tracking off for client mail; warm the domain with personal low-volume sends.

## Public portfolio

Curated case studies live in `src/lib/portfolio.ts`. Admin CRM projects are separate — keep them aligned when you publish new work. Brand constants (email, phone, social) live in `src/lib/brand.ts`.

## Legal

- `/privacy` — Privacy Policy (POPIA-aware)
- `/terms` — Terms of Use
