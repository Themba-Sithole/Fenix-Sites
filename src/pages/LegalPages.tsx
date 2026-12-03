import { Link } from 'react-router-dom'
import { brand, mailto } from '../lib/brand'

export function PrivacyPage() {
  return (
    <main className="page legal-page section-shell">
      <nav className="seo-crumbs" aria-label="Breadcrumb">
        <Link to="/">Fenix Sites</Link><span>/</span><span>Privacy Policy</span>
      </nav>
      <p className="eyebrow">Legal / POPIA-aware</p>
      <h1>Privacy Policy</h1>
      <p className="legal-lead">
        Fenix Sites (“we”, “us”) respects your privacy. This policy explains what we collect when you use {brand.origin.replace('https://', '')}, our contact form, and the Ask Fenix assistant.
      </p>
      <div className="legal-body">
        <section>
          <h2>Who we are</h2>
          <p>
            Fenix Sites is an independent digital agency based in {brand.location}, {brand.country}.
            Contact: <a href={mailto}>{brand.email}</a> · <a href={`tel:${brand.phoneTel}`}>{brand.phoneDisplay}</a>.
          </p>
        </section>
        <section>
          <h2>Information we collect</h2>
          <ul>
            <li>Contact enquiries: name, email, optional phone, business name, selected services, and your project message.</li>
            <li>Ask Fenix chat: the questions you type. Messages may be processed by Groq AI to generate replies. Do not share passwords, payment details, or sensitive personal information in chat.</li>
            <li>Technical data: standard server or hosting logs (for example IP address, browser type, and pages requested) when you visit the site.</li>
            <li>Optional analytics: if enabled on our hosting platform, aggregated traffic metrics that help us understand site usage.</li>
          </ul>
        </section>
        <section>
          <h2>How we use information</h2>
          <ul>
            <li>To respond to project enquiries and provide quotes.</li>
            <li>To operate and improve the website and Ask Fenix assistant.</li>
            <li>To meet legal or accounting obligations where required.</li>
          </ul>
        </section>
        <section>
          <h2>Sharing</h2>
          <p>
            We use trusted processors to run the site: hosting (for example Vercel), database services (Supabase when configured), email delivery for form submissions (Formspree), and Groq for AI chat replies.
            We do not sell your personal information.
          </p>
        </section>
        <section>
          <h2>Retention &amp; security</h2>
          <p>
            Enquiry records are kept only as long as needed to handle your request and maintain normal business records.
            We take reasonable technical measures to protect information, but no online transmission is completely secure.
          </p>
        </section>
        <section>
          <h2>Your rights (South Africa)</h2>
          <p>
            Under POPIA you may request access to, correction of, or deletion of personal information we hold about you, subject to legal limits.
            Email <a href={mailto}>{brand.email}</a> to make a request.
          </p>
        </section>
        <section>
          <h2>Updates</h2>
          <p>We may update this policy as our services change. The latest version will always be published on this page.</p>
          <p className="legal-updated">Last updated: March 2026</p>
        </section>
      </div>
    </main>
  )
}

export function TermsPage() {
  return (
    <main className="page legal-page section-shell">
      <nav className="seo-crumbs" aria-label="Breadcrumb">
        <Link to="/">Fenix Sites</Link><span>/</span><span>Terms of Use</span>
      </nav>
      <p className="eyebrow">Legal / Website terms</p>
      <h1>Terms of Use</h1>
      <p className="legal-lead">
        By using the Fenix Sites website you agree to these terms. Project work is governed by a separate written quote or agreement.
      </p>
      <div className="legal-body">
        <section>
          <h2>Website content</h2>
          <p>
            Portfolio examples, service descriptions and copy on this site are for general information.
            They do not create a binding engagement until we confirm scope and pricing in writing.
          </p>
        </section>
        <section>
          <h2>Quotes &amp; services</h2>
          <p>
            Prices, timelines and deliverables depend on your brief. We do not guarantee search rankings, specific business results, or third-party platform outcomes.
          </p>
        </section>
        <section>
          <h2>Ask Fenix</h2>
          <p>
            The on-site assistant provides general guidance about Fenix Sites. It may use AI and can be inaccurate.
            It is not legal, financial or medical advice. For project decisions, contact our team.
          </p>
        </section>
        <section>
          <h2>Acceptable use</h2>
          <p>
            Do not misuse the site, attempt unauthorised access, submit abusive content, or use automated tools to overload forms or chat.
          </p>
        </section>
        <section>
          <h2>Intellectual property</h2>
          <p>
            Site design, branding and original content belong to Fenix Sites or our licensors unless otherwise agreed for client work.
          </p>
        </section>
        <section>
          <h2>Liability</h2>
          <p>
            To the fullest extent permitted by South African law, we are not liable for indirect or consequential loss arising from use of this website.
            Nothing in these terms limits rights you cannot waive under applicable law.
          </p>
        </section>
        <section>
          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={mailto}>{brand.email}</a> · {brand.location}, {brand.country}.
          </p>
          <p className="legal-updated">Last updated: March 2026</p>
        </section>
      </div>
    </main>
  )
}

export function NotFoundPage() {
  return (
    <main className="page legal-page section-shell not-found-page">
      <p className="eyebrow">404 / Page not found</p>
      <h1>This page<br /><em>flew off.</em></h1>
      <p className="legal-lead">The link may be outdated, or the page may have moved. Try one of these instead.</p>
      <div className="not-found-actions">
        <Link className="button button--ember" to="/">Back home</Link>
        <Link className="button button--ghost" to="/portfolio">View work</Link>
        <Link className="button button--ghost" to="/contact">Contact us</Link>
      </div>
    </main>
  )
}
