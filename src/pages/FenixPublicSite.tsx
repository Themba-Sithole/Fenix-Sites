import { type CSSProperties, type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { applyNotFoundSeo, applySeo, getServicePage, servicePages, type SeoPath, type ServiceContent } from '../seo'
import { submitInquiry } from '../hooks/useInquiries'
import { deliverContact } from '../lib/deliverContact'
import { brand, mailto, telHref } from '../lib/brand'
import { PrivacyPage, TermsPage } from './LegalPages'
import { PhoenixCompanion } from './PhoenixCompanion'
import { PhoenixChat } from './PhoenixChat'
import { NationalPage } from './NationalPage'
import './FenixPublicSite.css'

type View = 'home' | 'work' | 'services' | 'about' | 'contact'
type Filter = 'All Work' | 'Websites' | 'E-commerce' | 'Web Apps'

type Project = {
  name: string
  category: string
  filter: Exclude<Filter, 'All Work'>
  url: string
  description: string
  tone: string
  action?: string
  localImage?: string
}

const projects: Project[] = [
  {
    name: 'NewTech Global',
    category: 'Security & technology installation',
    filter: 'Websites',
    url: 'https://newtechglobalinstallations.co.za/',
    description: 'A service-led website for integrated security, networking and technology installations.',
    tone: '#93d8ff',
  },
  {
    name: 'Nexora',
    category: 'Construction website',
    filter: 'Websites',
    url: 'https://nexora-sable-two.vercel.app/',
    description: 'A confident digital presence built around construction capability and project delivery.',
    tone: '#d9a649',
  },
  {
    name: 'ChikwamaPay',
    category: 'Fintech website',
    filter: 'Websites',
    url: 'https://www.chikwamapay.com/',
    description: 'A clear product experience for a financial technology brand making payments more accessible.',
    tone: '#66e1b6',
  },
  {
    name: 'Prime Ledger Accounting',
    category: 'Professional services website',
    filter: 'Websites',
    url: 'https://prime-ledger-accounting.vercel.app/',
    description: 'A polished professional-services site that makes accounting support simple to navigate.',
    tone: '#aabdf6',
    localImage: '/images/portfolio/prime-ledger.jpg',
  },
  {
    name: 'D-S Panel Shop',
    category: 'Automotive services website',
    filter: 'Websites',
    url: 'https://ds-panel-shop.vercel.app/',
    description: 'An automotive services website focused on repair expertise and straightforward enquiries.',
    tone: '#ee5d4d',
  },
  {
    name: 'Scatterlings of Africa',
    category: 'E-commerce',
    filter: 'E-commerce',
    url: 'https://scatterlingsofafrica.shop/',
    description: 'A richly branded online shop designed to let an expressive product catalogue lead.',
    tone: '#d19e66',
  },
  {
    name: 'The Standard Barber',
    category: 'Local business website',
    filter: 'Websites',
    url: 'https://the-standard-barber.vercel.app/',
    description: 'A sharp local-business website for services, atmosphere and booking intent.',
    tone: '#e8d7b1',
  },
  {
    name: 'ECG TJNC Cape Town',
    category: 'Church & community website',
    filter: 'Websites',
    url: 'https://ecg-church.vercel.app/',
    description: 'A community hub organised around events, ministries, service times and livestream access.',
    tone: '#bc93ff',
  },
  {
    name: 'Company Partners',
    category: 'Corporate website',
    filter: 'Websites',
    url: 'https://company-partners-six.vercel.app/',
    description: 'A structured corporate website that presents services and business information with clarity.',
    tone: '#7cb9ee',
  },
  {
    name: 'TapNGo Verify',
    category: 'Software product marketing',
    filter: 'Web Apps',
    url: 'https://tapngoverify.vercel.app/',
    description: 'A focused product marketing site introducing a digital verification experience.',
    tone: '#6ee7ce',
  },
  {
    name: 'HoopZone',
    category: 'Sports web app',
    filter: 'Web Apps',
    url: 'https://thebasketballapp.vercel.app/',
    description: 'A sign-in-led basketball product experience for players and the wider hoops community.',
    tone: '#ff7d32',
    action: 'Open App',
  },
  {
    name: 'HidiJobs',
    category: 'Website project',
    filter: 'Websites',
    url: 'https://hidijobs.com/',
    description: 'A website project. Further project details are still to be confirmed.',
    tone: '#d6d2c7',
  },
]

const featuredNames = ['NewTech Global', 'ChikwamaPay', 'HoopZone']
const featureProjects = featuredNames.map((name) => projects.find((project) => project.name === name)!)
const viewPath = (view: View) => view === 'home' ? '/' : view === 'work' ? '/portfolio' : '/' + view
const filters: Filter[] = ['All Work', 'Websites', 'E-commerce', 'Web Apps']
const serviceOptions = [
  'Website design & development',
  'Software development',
  'Graphic Design',
  'Printing Services',
  'Digital Marketing',
  'AI chatbots & automation',
  'Business IT setup & support',
]

const icons = {
  arrow: (
    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" /></svg>
  ),
  external: (
    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5h8v8M15 5 5 15" /></svg>
  ),
}

function screenshot(project: Project) {
  if (project.localImage) return project.localImage
  return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(project.url)}?w=1400`
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? 'brand--compact' : ''}`} aria-label="Fenix Sites">
      <img src="/fenix-lockup.png" alt="Fenix Sites" width="192" height="182" style={{ width: compact ? 90 : 58, height: "auto" }} />
    </div>
  )
}

function ArrowLink({
  children,
  onClick,
  external,
  href,
  className = '',
}: {
  children: React.ReactNode
  onClick?: () => void
  external?: boolean
  href?: string
  className?: string
}) {
  if (href) {
    return (
      <a className={`arrow-link ${className}`} href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
        <span>{children}</span>{external ? icons.external : icons.arrow}
      </a>
    )
  }
  return <button className={`arrow-link ${className}`} onClick={onClick}><span>{children}</span>{icons.arrow}</button>
}

function Header({ current, navigate }: { current: View; navigate: (view: View, anchor?: string) => void }) {
  const [open, setOpen] = useState(false)
  const links: { label: string; view: View }[] = [
    { label: 'Work', view: 'work' },
    { label: 'Services', view: 'services' },
    { label: 'About', view: 'about' },
    { label: 'Contact', view: 'contact' },
  ]
  const go = (view: View) => {
    setOpen(false)
    navigate(view)
  }
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])
  return (
    <header className={`site-header${open ? ' is-menu-open' : ''}`}>
      <Link className="brand-button" to="/" onClick={() => setOpen(false)} aria-label="Fenix Sites home"><Brand /></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map((link) => (
          <Link className={current === link.view ? 'active' : ''} to={viewPath(link.view)} key={link.view} aria-current={current === link.view ? 'page' : undefined}>{link.label}</Link>
        ))}
      </nav>
      <Link className="header-cta" to="/contact">Start a project {icons.arrow}</Link>
      <button className={`menu-button ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
        <span /><span />
      </button>
      {open && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-menu-number">Menu / 05</div>
          <nav aria-label="Mobile navigation">
            <button onClick={() => go('home')}>Home <span>01</span></button>
            {links.map((link, index) => <button key={link.view} onClick={() => go(link.view)}>{link.label} <span>0{index + 2}</span></button>)}
          </nav>
          <div className="mobile-menu-contact">
            <a href={mailto}>{brand.email}</a>
            <a href={telHref}>{brand.phoneDisplay}</a>
          </div>
        </div>
      )}
    </header>
  )
}

function ProjectCard({ project, large = false, onOpen }: { project: Project; large?: boolean; onOpen: () => void }) {
  return (
    <article className={`project-card project-card--${project.name.toLowerCase().replaceAll(' ', '-')} ${large ? 'project-card--large' : ''}`} style={{ '--project-tone': project.tone } as CSSProperties}>
      <button className="project-image" onClick={onOpen} aria-label={`View ${project.name} project details`}>
        {project.name === 'HidiJobs' ? <div className="project-branded-preview"><span>PORTFOLIO / WEBSITE</span><strong>Hidi<span>Jobs</span></strong><small>hidijobs.com</small></div> : <img src={screenshot(project)} alt={`${project.name} website homepage preview`} loading={large ? 'eager' : 'lazy'} onError={event => { event.currentTarget.hidden = true }} />}
        <span className="project-open">View project {icons.arrow}</span>
      </button>
      <div className="project-meta">
        <div>
          <p>{project.category}</p>
          <button onClick={onOpen}><h3>{project.name}</h3></button>
          <button className="case-study-link" onClick={onOpen}>View case study {icons.arrow}</button>
        </div>
        <a href={project.url} target="_blank" rel="noreferrer" aria-label={`${project.action || 'Visit live site'}: ${project.name}`}>
          {project.action || 'Visit live site'} {icons.external}
        </a>
      </div>
    </article>
  )
}

function ProjectModal({ project, close }: { project: Project; close: () => void }) {
  useEffect(() => {
    const key = (event: KeyboardEvent) => event.key === 'Escape' && close()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [close])
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <article className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-title">
        <button className="modal-close" onClick={close} aria-label="Close project details">Close <span>×</span></button>
        <div className="modal-image" style={{ '--project-tone': project.tone } as CSSProperties}>
          {project.name === 'HidiJobs' ? <div className="project-branded-preview"><span>PORTFOLIO / WEBSITE</span><strong>Hidi<span>Jobs</span></strong><small>hidijobs.com</small></div> : <img src={screenshot(project)} alt={`${project.name} website preview`} />}
        </div>
        <div className="modal-copy">
          <p className="eyebrow">{project.category}</p>
          <h2 id="project-title">{project.name}</h2>
          <div className="modal-story">
            <div><span>The brief</span><p>Give this {project.category.toLowerCase()} a clear, credible digital home that helps visitors understand the offer.</p></div>
            <div><span>The experience</span><p>{project.description}</p></div>
            <div><span>Explore</span><p>Open the public project to see the live navigation, content and responsive experience.</p></div>
          </div>
          <ArrowLink href={project.url} external>{project.action || 'Visit live site'}</ArrowLink>
        </div>
      </article>
    </div>
  )
}

const heroServices = [
  { index: '01', name: 'Web design', detail: 'Business websites', to: '/website-design-cape-town' },
  { index: '02', name: 'Digital marketing', detail: 'Campaigns that travel', to: '/digital-marketing-cape-town' },
  { index: '03', name: 'Software', detail: 'Tools people can use', to: '/software-development-cape-town' },
]

function Hero() {
  return (
    <section className="hero">
      <div className="hero-coordinate" aria-hidden="true"><span>FS / 01</span><span>33°55′ S · 18°25′ E</span><span>WEB DESIGN IN CAPE TOWN</span></div>
      <div className="hero-layout">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span className="hero-signal" /> CAPE TOWN WEB DESIGN STUDIO <span>— 01</span></div>
          <h1><span>Web design</span><span>built to ignite.</span><span><em>Made to last.</em></span></h1>
          <p>Fenix Sites designs and builds websites for businesses. We also develop software, brand, print and digital marketing from Hout Bay, Cape Town.</p>
          <div className="hero-actions">
            <Link className="button button--ember" to="/contact">Start a project {icons.arrow}</Link>
            <Link className="button button--ghost" to="/portfolio">Explore our work {icons.arrow}</Link>
          </div>
        </div>
        <div className="hero-sculpture">
          <div className="phoenix-stage-grid" aria-hidden="true" />
          <PhoenixCompanion />
        </div>
      </div>
      <nav className="hero-services" aria-label="Explore Fenix services">
        {heroServices.map((service) => (
          <Link to={service.to} key={service.to}>
            <span>{service.index}</span>
            <strong>{service.name}</strong>
            <small>{service.detail}</small>
          </Link>
        ))}
      </nav>
      <div className="hero-foot"><a href="#capabilities"><span>↓</span> Scroll to explore</a><div>WEB DESIGN <b>+</b> SOFTWARE <b>+</b> MARKETING</div><span>FENIX / STUDIO</span></div>
    </section>
  )
}

function NotFoundPage() {
  return (
    <main className="page not-found-page section-shell">
      <p className="eyebrow">404</p>
      <h1>This page is not here.</h1>
      <p>The address may be mistyped, or the page may have moved. Head home, or look through website design work and services.</p>
      <div className="hero-actions">
        <Link className="button button--ember" to="/">Back to home</Link>
        <Link className="button button--ghost" to="/portfolio">Explore our work</Link>
      </div>
    </main>
  )
}

function Home({ navigate, openProject }: { navigate: (view: View, anchor?: string) => void; openProject: (project: Project) => void }) {
  return (
    <>
      <Hero />
      <section className="home-capabilities" id="capabilities">
        <article className="home-capability home-capability--digital">
          <span className="capability-index">01 / DIGITAL DEVELOPMENT</span>
          <h2>Web &<br />Software</h2>
          <p>Websites, e-commerce and custom software designed to make the business easier to understand and use.</p>
          <Link className="arrow-link" to="/website-design-cape-town"><span>Website design in Cape Town</span>{icons.arrow}</Link>
          <Link className="arrow-link" to="/web-design-south-africa"><span>Web design across South Africa</span>{icons.arrow}</Link>
        </article>
        <article className="home-capability home-capability--marketing">
          <span className="capability-index">02 / CREATIVE &amp; MARKETING</span>
          <h2>Fenix Sites<br /><em>Marketing</em></h2>
          <p>Graphic design, physical print and digital campaigns built as one connected visual system.</p>
          <ArrowLink onClick={() => navigate('services', 'marketing')}>Explore marketing</ArrowLink>
        </article>
      </section>
      <section className="work-preview section-shell">
        <div className="section-heading">
          <div><h2>Work that<br /><em>holds attention.</em></h2></div>
          <p>One business website, one fintech brand and one software product — a focused view of the range.</p>
        </div>
        <div className="featured-grid featured-grid--three">
          {featureProjects.map((project, index) => <ProjectCard project={project} large={index === 0} key={project.name} onOpen={() => openProject(project)} />)}
        </div>
        <Link className="view-all-button" to="/portfolio"><span>View all work</span><span>{projects.length} projects</span>{icons.arrow}</Link>
      </section>
      <section className="home-marketing">
        <div className="home-marketing-intro section-shell">
          <div>
            <h2>One idea.<br />Every <em>surface.</em></h2>
          </div>
          <p>We carry the same visual idea from a tactile printed piece into the digital formats that take it further.</p>
        </div>
        <div className="marketing-editorial section-shell">
          <div className="marketing-art">
            <img src="/images/marketing-spread.webp" alt="Sample creative showing one ember-orange visual system across a poster, flyer and social campaign formats" loading="lazy" />
            <span>Illustrative sample creative</span>
          </div>
          <div className="marketing-links">
            <article>
              <button onClick={() => navigate('services', 'graphic-design')}><h3>Graphic Design</h3>{icons.arrow}</button>
              <p>Identity and layout work for posters, flyers, cards and logos.</p>
            </article>
            <article>
              <button onClick={() => navigate('services', 'printing')}><h3>Printing Services</h3>{icons.arrow}</button>
              <p>Glossy prints, posters and banners produced for the physical world.</p>
            </article>
            <article>
              <button onClick={() => navigate('services', 'digital-marketing')}><h3>Digital Marketing</h3>{icons.arrow}</button>
              <p>Social management and advertising that extends the campaign.</p>
            </article>
            <ArrowLink onClick={() => navigate('services', 'marketing')}>Explore Fenix Sites Marketing</ArrowLink>
          </div>
        </div>
      </section>
      <ContactBanner navigate={navigate} showLabel={false} />
    </>
  )
}

function WorkPage({ openProject }: { openProject: (project: Project) => void }) {
  const [filter, setFilter] = useState<Filter>('All Work')
  const visible = useMemo(() => filter === 'All Work' ? projects : projects.filter((project) => project.filter === filter), [filter])
  return (
    <main className="page">
      <section className="page-intro section-shell">
        <p className="eyebrow">Portfolio / 12 projects</p>
        <h1>Selected work,<br /><em>built to work.</em></h1>
        <p>Websites, online stores and digital products across technology, finance, construction, community and culture.</p>
      </section>
      <section className="work-list section-shell">
        <div className="filter-bar" aria-label="Filter portfolio">
          {filters.map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}<sup>{item === 'All Work' ? projects.length : projects.filter((p) => p.filter === item).length}</sup></button>)}
        </div>
        <div className="all-work-grid">
          {visible.map((project, index) => <ProjectCard project={project} large={index % 5 === 0} key={project.name} onOpen={() => openProject(project)} />)}
        </div>
      </section>
    </main>
  )
}

const serviceGroups = [
  {
    number: '01',
    eyebrow: 'Fenix Sites / Web & Software',
    title: 'Website design & development',
    copy: 'Responsive, high-performance websites designed around a clear message and a useful customer journey.',
    items: ['Business websites', 'Landing pages', 'E-commerce', 'Mobile-first builds', 'SEO-ready foundations', 'Hosting & domain management'],
    path: '/website-design-cape-town',
  },
  {
    number: '02',
    eyebrow: 'Fenix Sites / Web & Software',
    title: 'Software development',
    copy: 'Focused digital products and business tools with interfaces people can understand and use.',
    items: ['Web applications', 'Business tools', 'Booking systems', 'Product interfaces', 'API integrations', 'Ongoing support'],
    path: '/software-development-cape-town',
  },
  {
    number: '03',
    eyebrow: 'Fenix Sites / Intelligent Solutions',
    title: 'AI chatbots & automation',
    copy: 'Branded AI assistants that answer customer questions, streamline enquiries, and support practical business workflows.',
    items: ['Website AI chatbots', 'Knowledge-base assistants', 'Customer support automation', 'AI workflow integration', 'Lead qualification', 'Privacy-conscious deployment'],
    path: '/ai-chatbots-cape-town',
  },
  {
    number: '04',
    eyebrow: 'Fenix Sites / On-site IT',
    title: 'Business IT setup & support',
    copy: 'Practical on-site IT deployment for Cape Town businesses, from new workstations to a functional office technology setup.',
    items: ['Desktop and laptop setup', 'Workstation configuration', 'Software installation', 'Printer and peripheral setup', 'Basic office connectivity', 'IT support and handover'],
    path: '/business-it-setup-cape-town',
  },
]

const aboutProcess = [
  { number: '01', title: 'Understand', copy: 'Define the audience, the offer and what the work needs to achieve before choosing the format.' },
  { number: '02', title: 'Design', copy: 'Build a visual direction that holds together across a website, identity and campaign.' },
  { number: '03', title: 'Build', copy: 'Turn the direction into a fast, accessible digital product and practical creative materials.' },
  { number: '04', title: 'Launch', copy: 'Put the website, print and digital campaign into market as one connected experience.' },
]

function ServiceLanding({ service }: { service: ServiceContent & { path: SeoPath } }) {
  return (
    <main className="page seo-service-page">
      <section className="section-shell seo-service-intro">
        <nav className="seo-crumbs" aria-label="Breadcrumb"><Link to="/">Fenix Sites</Link><span>/</span><Link to="/services">Services</Link><span>/</span><span>{service.name}</span></nav>
        <p className="eyebrow">Fenix Sites / Cape Town, South Africa</p>
        <h1>{service.heading}</h1>
        <p className="seo-service-lead">{service.intro}</p>
        <div className="seo-service-actions">
          <Link className="button button--ember" to="/contact" state={{ preselected: [service.inquiry] }}>Request a project quote {icons.arrow}</Link>
          <Link className="button button--ghost" to="/portfolio">Explore our work</Link>
        </div>
      </section>
      <section className="section-shell seo-service-details">
        {service.sections.map(section => <article key={section.heading}><h2>{section.heading}</h2>{section.text && <p>{section.text}</p>}{section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}</article>)}
      </section>
      {service.path === '/website-design-cape-town' && (
        <section className="seo-service-directory section-shell">
          <p className="eyebrow">Proof in the portfolio</p>
          <h2>Explore real website design projects</h2>
          <p>See how different businesses present their services and products online.</p>
          <div>{projects.filter(project => ['NewTech Global', 'ChikwamaPay', 'D-S Panel Shop', 'The Standard Barber'].includes(project.name)).map(project => <a href={project.url} target="_blank" rel="noreferrer" key={project.name}>{project.name} — {project.category} {icons.external}</a>)}</div>
          <Link className="arrow-link" to="/portfolio"><span>See all projects and descriptions</span>{icons.arrow}</Link>
        </section>
      )}
      <section className="seo-faq section-shell">
        <p className="eyebrow">Frequently asked questions</p>
        <h2>Before we get started</h2>
        {service.faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}
      </section>
      <section className="seo-service-directory section-shell">
        <p className="eyebrow">Fenix Sites / More capabilities</p>
        <h2>Explore our other services</h2>
        <div>{servicePages.filter(item => item.path !== service.path).map(item => <Link to={item.path} key={item.path}>{item.name} {icons.arrow}</Link>)}</div>
      </section>
    </main>
  )
}

function ServicesPage({ navigate, inquire }: { navigate: (view: View, anchor?: string) => void; inquire: (service: string) => void }) {
  return (
    <main className="page services-page">
      <section className="services-hero alive-hero" data-alive-hero>
        <div className="services-hero-atmosphere" aria-hidden="true">
          <img src="/images/digital-marketing.webp" alt="" data-alive-parallax="0.12" />
          <div className="services-hero-veil" />
          <span className="alive-ember alive-ember--a" />
          <span className="alive-ember alive-ember--b" />
          <span className="alive-ash" />
        </div>
        <div className="section-shell services-hero-copy reveal-in is-visible">
          <p className="eyebrow"><i className="alive-signal" aria-hidden="true" /> Fenix Sites / Capabilities</p>
          <h1>Everything it takes<br />to <em>show up well.</em></h1>
          <p>Digital products, creative systems and campaigns from one Cape Town studio — so the build, brand and launch stay aligned.</p>
          <div className="services-path-jump" aria-label="Jump to service groups">
            <a href="#digital-build"><span>01</span>Digital build</a>
            <a href="#marketing"><span>02</span>Marketing</a>
          </div>
        </div>
      </section>

      <section className="services-index section-shell reveal-in" aria-labelledby="services-index-heading">
        <div className="services-index-head">
          <p className="eyebrow">Quick index</p>
          <h2 id="services-index-heading">Find the right service</h2>
        </div>
        <div className="services-index-list">
          {servicePages.map((item, index) => (
            <Link
              to={item.path}
              key={item.path}
              className="services-index-item reveal-in"
              style={{ '--reveal-delay': `${80 + index * 55}ms` } as CSSProperties}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{item.name}</strong>
              {icons.arrow}
            </Link>
          ))}
        </div>
      </section>

      <section className="service-rows section-shell" id="digital-build">
        <div className="service-group-intro reveal-in">
          <p className="eyebrow">Digital build / 01–04</p>
          <h2>Websites, software,<br />AI and <em>on-site IT.</em></h2>
          <p>From a clear business website to custom tools, assistants and practical office technology — built to be used every day.</p>
        </div>
        {serviceGroups.map((service, index) => (
          <article
            className="service-row reveal-in"
            key={service.number}
            style={{ '--reveal-delay': `${index * 90}ms` } as CSSProperties}
          >
            <div className="service-number">{service.number}</div>
            <div>
              <p className="eyebrow">{service.eyebrow}</p>
              <h2>{service.title}</h2>
            </div>
            <div>
              <p>{service.copy}</p>
              <ul>{service.items.map((item) => <li key={item}>{item}</li>)}</ul>
              <div className="service-row-actions">
                <Link className="arrow-link" to={service.path}><span>Explore this service</span>{icons.arrow}</Link>
                <ArrowLink onClick={() => inquire(service.title)}>Enquire</ArrowLink>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="marketing-intro section-shell" id="marketing">
        <div className="marketing-glow alive-glow" aria-hidden="true" />
        <p className="eyebrow reveal-in">Fenix Sites Marketing / 05–07</p>
        <h2 className="reveal-in">From a sharper identity<br />to a <em>wider audience.</em></h2>
        <p className="reveal-in">A connected creative division for businesses that need design made, materials printed and campaigns put into market.</p>
      </section>

      <section className="marketing-services section-shell">
        <ServiceFeature
          number="05"
          title="Graphic Design"
          image="/images/brand-design.webp"
          alt="Identity and editorial layout system sample"
          copy="Clear, versatile visual design across the pieces your business uses every day."
          items={['Poster design', 'Pamphlet and flyer design', 'Birthday card design', 'Logo design']}
          id="graphic-design"
          path="/graphic-design-cape-town"
          onInquire={() => inquire('Graphic Design')}
        />
        <ServiceFeature
          number="06"
          title="Printing Services"
          image="/images/printing.webp"
          alt="Glossy print, poster and banner finish samples"
          copy="Design-ready physical output with practical choices for format, finish and scale."
          items={['Glossy paper printing', 'Poster printing in A4, A3 and A2', 'Banner printing', 'Printing of custom designs']}
          id="printing"
          path="/printing-services-cape-town"
          onInquire={() => inquire('Printing Services')}
          reverse
        />
        <ServiceFeature
          number="07"
          title="Digital Marketing"
          image="/images/digital-marketing.webp"
          alt="Coordinated digital campaign creative across formats"
          copy="Coordinated campaigns that keep your business visible and your message consistent."
          items={['Social media management', 'Business advertising', 'Brand awareness and client exposure']}
          id="digital-marketing"
          path="/digital-marketing-cape-town"
          onInquire={() => inquire('Digital Marketing')}
        />
      </section>

      <section className="engagement-strip section-shell reveal-in" aria-labelledby="engagement-heading">
        <p className="eyebrow">How a project moves</p>
        <h2 id="engagement-heading">Brief. Build. <em>Launch.</em></h2>
        <ol className="engagement-steps">
          <li className="reveal-in" style={{ '--reveal-delay': '60ms' } as CSSProperties}><span>01</span><strong>Brief</strong><p>Share goals, audience and constraints so we can scope the right mix of services.</p></li>
          <li className="reveal-in" style={{ '--reveal-delay': '140ms' } as CSSProperties}><span>02</span><strong>Build</strong><p>Design and develop the digital product, creative system or campaign as one thread.</p></li>
          <li className="reveal-in" style={{ '--reveal-delay': '220ms' } as CSSProperties}><span>03</span><strong>Launch</strong><p>Ship live assets, print and marketing with a clear handover for what comes next.</p></li>
        </ol>
      </section>

      <section className="seo-faq section-shell" aria-labelledby="service-faq">
        <p className="eyebrow">Your project / Frequently asked questions</p>
        <h2 id="service-faq">Questions before we start?</h2>
        <details><summary>Do you design websites for businesses in Cape Town?</summary><p>Yes. Fenix Sites is based in Cape Town and builds responsive business websites, landing pages and online stores. We also work with clients remotely across South Africa. See <Link to="/web-design-south-africa">web design in South Africa</Link>.</p></details>
        <details><summary>Can you build custom software or a booking system?</summary><p>We develop web applications, business tools, booking systems and integrations. Tell us about your workflow so we can recommend an appropriate solution.</p></details>
        <details><summary>Can you help with design, print and digital marketing together?</summary><p>Yes. Our marketing division offers logo and graphic design, posters, flyers, printing, social media management and advertising for a consistent brand across digital and physical formats.</p></details>
        <details><summary>How do I request a quote?</summary><p>Visit our <Link to="/contact">contact page</Link> and describe your project, goals and required services. We can discuss the scope before preparing a tailored quote.</p></details>
      </section>
      <ContactBanner navigate={navigate} />
    </main>
  )
}

function ServiceFeature({ number, title, image, alt, copy, items, id, path, onInquire, reverse = false }: { number: string; title: string; image: string; alt: string; copy: string; items: string[]; id: string; path: string; onInquire: () => void; reverse?: boolean }) {
  return (
    <article className={`service-feature ${reverse ? 'service-feature--reverse' : ''} reveal-in`} id={id}>
      <div className="service-photo"><img src={image} alt={alt} loading="lazy" /></div>
      <div className="service-feature-copy">
        <p className="eyebrow">Marketing service / {number}</p>
        <h2>{title}</h2>
        <p>{copy}</p>
        <ul>{items.map((item) => <li key={item}><span>↳</span>{item}</li>)}</ul>
        <div className="service-row-actions">
          <Link className="arrow-link" to={path}><span>Explore this service</span>{icons.arrow}</Link>
          <ArrowLink onClick={onInquire}>Enquire about {title}</ArrowLink>
        </div>
      </div>
    </article>
  )
}

function AboutPage({ navigate }: { navigate: (view: View) => void }) {
  return (
    <main className="page about-page">
      <section className="about-hero alive-hero" data-alive-hero>
        <div className="about-hero-media" aria-hidden="true">
          <img src="/images/fenix-sculpture.webp" alt="" data-alive-parallax="0.16" />
          <div className="about-hero-veil" />
          <span className="alive-ember alive-ember--a" />
          <span className="alive-ember alive-ember--b" />
          <span className="alive-ash" />
        </div>
        <div className="section-shell about-hero-copy reveal-in is-visible">
          <p className="eyebrow"><i className="alive-signal" aria-hidden="true" /> About / Fenix Sites</p>
          <p className="about-hero-brand">Fenix Sites</p>
          <h1>One agency for the build,<br />the brand, and <em>the launch.</em></h1>
          <p>Cape Town web design, software, creative and marketing — joined so your business shows up clearly online and in the world.</p>
          <div className="hero-actions">
            <Link className="button button--ember" to="/contact">Start a project {icons.arrow}</Link>
            <button className="button button--ghost" onClick={() => navigate('work')}>See the work {icons.arrow}</button>
          </div>
        </div>
      </section>

      <section className="about-story section-shell">
        <div className="about-story-visual reveal-in alive-media">
          <img src="/images/marketing-spread.webp" alt="Sample Fenix Sites creative system across print and digital formats" loading="lazy" />
        </div>
        <div className="about-story-copy reveal-in" style={{ '--reveal-delay': '120ms' } as CSSProperties}>
          <p className="eyebrow">The studio</p>
          <h2>Build it. Brand it.<br /><em>Take it further.</em></h2>
          <p>Clients hire us to build the digital product, create the visual system around it, produce the physical pieces and put the message in front of more people.</p>
          <p>That joined-up approach keeps the work clear. Fewer handovers. Less drift. One team looking at how the whole business shows up.</p>
        </div>
      </section>

      <section className="about-process section-shell" aria-labelledby="about-process-heading">
        <div className="about-process-head reveal-in">
          <p className="eyebrow">How we work</p>
          <h2 id="about-process-heading">A clear path from brief to live.</h2>
        </div>
        <ol className="about-process-track">
          {aboutProcess.map((step, index) => (
            <li
              className="reveal-in"
              key={step.number}
              style={{ '--reveal-delay': `${index * 110}ms` } as CSSProperties}
            >
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="about-presence section-shell reveal-in">
        <div>
          <p className="eyebrow">Based in Cape Town</p>
          <h2>{brand.location}</h2>
          <p>Independent digital studio working with businesses across South Africa — on-site when it helps, remote when it doesn’t. <Link to="/web-design-south-africa">See how we work nationally</Link>.</p>
        </div>
        <div className="about-presence-contact">
          <a href={mailto}>{brand.email}</a>
          <a href={telHref}>{brand.phoneDisplay}</a>
          <Link className="button button--ghost" to="/services">Explore services {icons.arrow}</Link>
        </div>
      </section>

      <section className="about-breadth section-shell reveal-in">
        <p className="eyebrow">Breadth, not buzzwords</p>
        <h2>From a security installer to a fintech product. From an online shop to a basketball app.</h2>
        <ArrowLink onClick={() => navigate('work')}>See the portfolio</ArrowLink>
      </section>

      <aside className="about-name-note section-shell reveal-in">
        <p className="eyebrow">Our name</p>
        <p>Officially <strong>Fenix Sites</strong> — with a phoenix-inspired mark. If you searched for “Phoenix Sites” and meant the Cape Town agency at fenixsites.co.za, you’re in the right place.</p>
        <Link className="arrow-link" to="/website-design-cape-town"><span>Cape Town website design</span>{icons.arrow}</Link>
      </aside>

      <ContactBanner navigate={navigate} />
    </main>
  )
}

function ContactPage({ preselected }: { preselected: string[] }) {
  const submitting = useRef(false)
  const [selected, setSelected] = useState<string[]>(preselected)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const printing = selected.includes('Printing Services')

  const toggleService = (service: string) => {
    setSelected((current) => current.includes(service) ? current.filter((item) => item !== service) : [...current, service])
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const nextErrors: Record<string, string> = {}
    if (!String(data.get('name') || '').trim()) nextErrors.name = 'Please tell us your name.'
    const email = String(data.get('email') || '').trim()
    if (!email) nextErrors.email = 'Please add your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email address.'
    const phone = String(data.get('phone') || '').trim()
    if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '')))) {
      nextErrors.phone = 'Enter a valid phone number, including the country code if applicable.'
    }
    if (!selected.length) nextErrors.services = 'Choose at least one service.'
    if (!String(data.get('brief') || '').trim()) nextErrors.brief = 'Give us a short outline of the project.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    submitting.current = true
    setStatus('sending')
    const printFields = [
      ['Print type', 'print_type'],
      ['Size', 'print_size'],
      ['Quantity', 'quantity'],
    ]
    const details = [
      data.get('business') && ['Business', data.get('business')],
      ...(printing ? printFields.map(([label, key]) => data.get(key) && [label, data.get(key)]) : []),
      printing && data.get('artwork') && ['Artwork', data.get('artwork') === 'ready' ? 'Supplied' : 'Design needed'],
    ].filter(Boolean).map((item) => (item as string[]).join(': '))
    try {
      await deliverContact({
        name: String(data.get('name')).trim(),
        email,
        phone: phone || null,
        budget: null,
        service: selected.join(', '),
        message: [String(data.get('brief')).trim(), ...details].join('\n'),
      }, submitInquiry)
      setStatus('success')
      form.reset()
      setSelected([])
    } catch {
      setStatus('error')
    } finally {
      submitting.current = false
    }
  }

  return (
    <main className="page contact-page">
      <section className="contact-layout section-shell">
        <div className="contact-intro">
          <p className="eyebrow">Start a project / Cape Town</p>
          <h1>What are we<br /><em>building?</em></h1>
          <p>Tell us what you need, where you are in the process and what a good outcome looks like.</p>
          <div className="contact-direct">
            <a href={mailto}>{brand.email}</a>
            <a href={telHref}>{brand.phoneDisplay}</a>
            <span>{brand.location}<br />{brand.country}</span>
          </div>
        </div>
        <form className="contact-form" onSubmit={submit} noValidate>
          <div className="field-grid">
            <Field label="Your name" name="name" required error={errors.name} placeholder="Name" />
            <Field label="Email address" name="email" type="email" required error={errors.email} placeholder="you@business.com" />
          </div>
          <div className="field-grid">
            <Field label="Phone number (optional)" name="phone" type="tel" error={errors.phone} placeholder="+27 82 123 4567" />
            <Field label="Business name" name="business" placeholder="Company or brand" />
          </div>
          <fieldset className={errors.services ? 'has-error' : ''}>
            <legend>What can we help with? <span>Select all that apply</span></legend>
            <div className="service-selector">
              {serviceOptions.map((service) => (
                <label key={service} className={selected.includes(service) ? 'selected' : ''}>
                  <input type="checkbox" checked={selected.includes(service)} onChange={() => toggleService(service)} />
                  <span>{service}</span><b>{selected.includes(service) ? '✓' : '+'}</b>
                </label>
              ))}
            </div>
            {errors.services && <p className="field-error">{errors.services}</p>}
          </fieldset>
          {printing && (
            <div className="print-options">
              <p className="eyebrow">Printing details / Optional</p>
              <div className="field-grid field-grid--three">
                <Field label="Print type" name="print_type" placeholder="Poster, banner…" />
                <Field label="Size" name="print_size" placeholder="A4, A3, A2…" />
                <Field label="Quantity" name="quantity" type="number" placeholder="How many?" />
              </div>
              <fieldset>
                <legend>Artwork</legend>
                <div className="radio-row">
                  <label><input type="radio" name="artwork" value="ready" /> I have artwork ready</label>
                  <label><input type="radio" name="artwork" value="design" /> I need it designed</label>
                </div>
              </fieldset>
            </div>
          )}
          <label className={`field ${errors.brief ? 'has-error' : ''}`}>
            <span>Project brief</span>
            <textarea name="brief" rows={5} placeholder="What are you looking to make, and when do you need it?" />
            {errors.brief && <small className="field-error">{errors.brief}</small>}
          </label>
          <button className="submit-button" type="submit" disabled={status === 'sending'}>
            <span>{status === 'sending' ? 'Sending enquiry…' : 'Send project enquiry'}</span>{icons.arrow}
          </button>
          <div className="form-status" aria-live="polite">
            {status === 'success' && <p className="success">Your enquiry was sent. Fenix Sites will get back to you.</p>}
            {status === 'error' && <p className="error">We couldn’t send that. Please try again or email us directly.</p>}
          </div>
        </form>
      </section>
    </main>
  )
}

function Field({ label, name, type = 'text', required, error, placeholder }: { label: string; name: string; type?: string; required?: boolean; error?: string; placeholder: string }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}{required && ' *'}</span>
      <input name={name} type={type} placeholder={placeholder} autoComplete={type === 'tel' ? 'tel' : undefined} aria-invalid={error ? true : undefined} />
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

function ContactBanner({ navigate, showLabel = true }: { navigate: (view: View) => void; showLabel?: boolean }) {
  return (
    <section className="contact-banner">
      {showLabel && <p className="eyebrow">Have something in mind?</p>}
      <button onClick={() => navigate('contact')}><span>Let’s build it.</span>{icons.arrow}</button>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer section-shell">
      <div className="footer-top">
        <Brand />
        <p>Websites, software, brand, print and digital marketing — built in Cape Town.</p>
      </div>
      <div className="footer-grid">
        <div><p className="footer-label">Explore</p><Link to="/portfolio">Work</Link><Link to="/services">Services</Link><Link to="/about">About</Link><Link to="/web-design-south-africa">South Africa</Link><Link to="/contact">Contact</Link></div>
        <div><p className="footer-label">Services</p>{servicePages.map(item => <Link to={item.path} key={item.path}>{item.name}</Link>)}</div>
        <div><p className="footer-label">Contact</p><a href={mailto}>{brand.email}</a><a href={telHref}>{brand.phoneDisplay}</a><span>{brand.location}</span></div>
        <div><p className="footer-label">Social</p><a href={brand.social.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={brand.social.facebook} target="_blank" rel="noreferrer">Facebook ↗</a><a href={brand.social.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} {brand.name}</span><span><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link></span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button></div>
    </footer>
  )
}

export default function FenixPublicSite() {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const path = location.pathname.replace(/^\/|\/$/g, '')
  const service = getServicePage('/' + path)
  const legal = path === 'privacy' || path === 'terms' ? path : null
  const national = path === 'web-design-south-africa'
  const knownPublic = path === '' || ['work', 'portfolio', 'services', 'about', 'contact', 'privacy', 'terms', 'web-design-south-africa'].includes(path) || Boolean(service)
  const notFound = !knownPublic
  const view: View = legal || national || notFound
    ? 'home'
    : service
      ? 'services'
      : path === 'portfolio'
        ? 'work'
        : ['work', 'services', 'about', 'contact'].includes(path)
          ? path as View
          : 'home'
  const [chatOpen, setChatOpen] = useState(false)
  useEffect(() => {
    if (notFound) {
      applyNotFoundSeo()
      return
    }
    if (legal) {
      applySeo(('/' + legal) as SeoPath)
      return
    }
    if (national) {
      applySeo('/web-design-south-africa')
      return
    }
    const canonicalPath: SeoPath = service ? service.path : view === 'home' ? '/' : view === 'work' ? '/portfolio' : '/' + view as SeoPath
    applySeo(canonicalPath, Boolean(service) || path === '' || ['work', 'portfolio', 'services', 'about', 'contact'].includes(path))
  }, [view, path, service, legal, national, notFound])
  const project = location.hash === '#project'
    ? projects.find((item) => item.name === location.state?.project) ?? null
    : null
  const preselected: string[] = location.state?.preselected ?? []
  const navigate = (next: View, anchor?: string) => {
    const pathname = next === 'home' ? '/' : next === 'work' ? '/portfolio' : '/' + next
    routerNavigate({ pathname, hash: anchor ? '#' + anchor : '' })
    if (!anchor) window.scrollTo(0, 0)
  }
  const inquire = (service: string) => routerNavigate('/contact', { state: { preselected: [service] } })
  const openProject = (nextProject: Project) => routerNavigate(
    { pathname: location.pathname, hash: '#project' },
    { state: { project: nextProject.name } },
  )
  const closeProject = () => routerNavigate(-1)
  useEffect(() => {
    if (location.hash && location.hash !== '#project') {
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    }
  }, [location.pathname, location.hash])
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = project ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [project])

  useEffect(() => {
    const root = document.querySelector('.fenix-public')
    if (!root) return
    const nodes = root.querySelectorAll('.reveal-in')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))

    const heroes = root.querySelectorAll<HTMLElement>('[data-alive-hero]')
    const onScroll = () => {
      heroes.forEach((hero) => {
        const rect = hero.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > window.innerHeight) return
        const progress = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)))
        hero.style.setProperty('--alive-scroll', progress.toFixed(3))
        hero.querySelectorAll<HTMLElement>('[data-alive-parallax]').forEach((layer) => {
          const amount = Number(layer.dataset.aliveParallax || 0.1)
          layer.style.transform = `translate3d(0, ${(progress * amount * 120).toFixed(1)}px, 0) scale(1.08)`
        })
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [location.pathname])

  return (
    <div className="fenix-public">
      <Header current={view} navigate={navigate} />
      {legal === 'privacy' && <PrivacyPage />}
      {legal === 'terms' && <TermsPage />}
      {national && <NationalPage />}
      {notFound && <NotFoundPage />}
      {!legal && !national && !notFound && view === 'home' && <Home navigate={navigate} openProject={openProject} />}
      {!legal && !national && !notFound && view === 'work' && <WorkPage openProject={openProject} />}
      {!legal && !national && !notFound && (service ? <ServiceLanding service={service} /> : view === 'services' && <ServicesPage navigate={navigate} inquire={inquire} />)}
      {!legal && !national && !notFound && view === 'about' && <AboutPage navigate={navigate} />}
      {!legal && !national && !notFound && view === 'contact' && <ContactPage key={location.key} preselected={preselected} />}
      <Footer />
      <PhoenixChat open={chatOpen} onOpen={() => setChatOpen(true)} onClose={() => setChatOpen(false)} collapsedPhoenix={false} hidden={Boolean(project)} />
      {project && <ProjectModal project={project} close={closeProject} />}
    </div>
  )
}



