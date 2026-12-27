import { Link } from 'react-router-dom'
import { brand, mailto, telHref } from '../lib/brand'

const cities = [
  {
    name: 'Johannesburg',
    copy: 'Johannesburg businesses can brief Fenix Sites remotely from Cape Town. We plan pages, content and launch over calls and shared documents, then hand over a live website your team can use.',
  },
  {
    name: 'Durban',
    copy: 'Durban companies that need a professional website can work with the same Cape Town studio. Discovery, design reviews and launch support happen online, with a clear written scope before build starts.',
  },
  {
    name: 'Pretoria',
    copy: 'Pretoria organisations often need a site that explains services, documents and contact paths clearly. We can scope that work remotely and keep Cape Town as the delivery base.',
  },
]

export function NationalPage() {
  return (
    <main className="page national-page">
      <section className="section-shell seo-service-intro">
        <nav className="seo-crumbs" aria-label="Breadcrumb">
          <Link to="/">Fenix Sites</Link><span>/</span><span>Web design in South Africa</span>
        </nav>
        <p className="eyebrow">Fenix Sites / South Africa</p>
        <h1>Web design for businesses across South Africa</h1>
        <p className="seo-service-lead">
          Fenix Sites is a Cape Town web design studio based in {brand.location}. We design and build responsive websites, online stores and related digital work for clients in Cape Town first, and we also take on remote projects elsewhere in South Africa.
        </p>
        <div className="seo-service-actions">
          <Link className="button button--ember" to="/contact">Start a project</Link>
          <Link className="button button--ghost" to="/portfolio">Explore our work</Link>
        </div>
      </section>

      <section className="section-shell national-copy">
        <article>
          <h2>Cape Town remains the home studio</h2>
          <p>
            Day-to-day website design, development and on-site IT setup are centred on Cape Town. If you are nearby, we can meet the work in person when that helps. Search pages for Cape Town services stay the primary local pages, including <Link to="/website-design-cape-town">website design in Cape Town</Link>.
          </p>
        </article>
        <article>
          <h2>Remote website projects in other cities</h2>
          <p>
            We work with clients in Johannesburg, Durban and Pretoria without claiming offices in those cities. The process is the same: understand the business, agree the pages and features, design, build, test and launch. Hosting, domain ownership and handover are discussed in the quote.
          </p>
        </article>
      </section>

      <section className="section-shell national-cities" aria-labelledby="national-cities-heading">
        <p className="eyebrow">Johannesburg, Durban and Pretoria</p>
        <h2 id="national-cities-heading">Remote delivery from Cape Town</h2>
        <div>
          {cities.map((city) => (
            <article key={city.name}>
              <h3>{city.name}</h3>
              <p>{city.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell national-copy">
        <article>
          <h2>Clients elsewhere in Africa</h2>
          <p>
            Fenix Sites can discuss remote website and software projects with clients elsewhere in Africa. Work is delivered from South Africa. We do not list regional offices, and we only describe projects that appear in the public portfolio.
          </p>
        </article>
        <article>
          <h2>Government and enterprise website projects</h2>
          <p>
            We can discuss website design and development for government and enterprise teams, including information architecture, accessibility, content structure and handover. We do not claim awarded contracts, certifications or procurement listings that are not published here. Share the brief, constraints and required documents through the contact page so we can say whether the scope is a fit.
          </p>
        </article>
      </section>

      <section className="seo-faq section-shell">
        <p className="eyebrow">National projects / Frequently asked questions</p>
        <h2>Working with Fenix Sites outside Cape Town</h2>
        <details>
          <summary>Do you only design websites for Cape Town businesses?</summary>
          <p>Cape Town is our primary market and the studio is in {brand.location}. We also take remote website projects from other South African cities and can discuss work with clients elsewhere in Africa.</p>
        </details>
        <details>
          <summary>Do you have offices in Johannesburg, Durban or Pretoria?</summary>
          <p>No. Those cities are served remotely from Cape Town. There is one published studio location: {brand.location}.</p>
        </details>
        <details>
          <summary>Can you quote a government or enterprise website?</summary>
          <p>Yes, we can review a brief and say whether the website scope is a fit. Any formal procurement, security or documentation requirements should be shared up front. Contact {brand.email} or {brand.phoneDisplay}.</p>
        </details>
      </section>

      <section className="section-shell national-contact">
        <p>Talk through a South African or remote website project.</p>
        <a href={mailto}>{brand.email}</a>
        <a href={telHref}>{brand.phoneDisplay}</a>
        <Link className="button button--ember" to="/contact">Request a quote</Link>
      </section>
    </main>
  )
}
