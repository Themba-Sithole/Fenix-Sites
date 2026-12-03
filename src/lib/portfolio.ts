export type PortfolioFilter = 'All Work' | 'Websites' | 'E-commerce' | 'Web Apps'

export type PortfolioProject = {
  name: string
  category: string
  filter: Exclude<PortfolioFilter, 'All Work'>
  url: string
  description: string
  tone: string
  brief: string
  outcome: string
  action?: string
  localImage?: string
}

export const portfolioProjects: PortfolioProject[] = [
  {
    name: 'NewTech Global',
    category: 'Security & technology installation',
    filter: 'Websites',
    url: 'https://newtechglobalinstallations.co.za/',
    description: 'A service-led website for integrated security, networking and technology installations.',
    tone: '#93d8ff',
    brief: 'Present a complex installation business clearly so homeowners and commercial clients can understand the offer and enquire with confidence.',
    outcome: 'A structured service site with clear pathways from capability to contact.',
    localImage: '/images/portfolio/newtech.jpg',
  },
  {
    name: 'Nexora',
    category: 'Construction website',
    filter: 'Websites',
    url: 'https://nexora-sable-two.vercel.app/',
    description: 'A confident digital presence built around construction capability and project delivery.',
    tone: '#d9a649',
    brief: 'Give a construction brand a credible online home that communicates capability without feeling generic.',
    outcome: 'A polished marketing site focused on trust, services and project delivery.',
    localImage: '/images/portfolio/nexora.jpg',
  },
  {
    name: 'ChikwamaPay',
    category: 'Fintech website',
    filter: 'Websites',
    url: 'https://www.chikwamapay.com/',
    description: 'A clear product experience for a financial technology brand making payments more accessible.',
    tone: '#66e1b6',
    brief: 'Explain a fintech product simply enough for first-time visitors while still feeling modern and trustworthy.',
    outcome: 'A product-led website that makes the value proposition easy to scan.',
    localImage: '/images/portfolio/chikwamapay.jpg',
  },
  {
    name: 'Prime Ledger Accounting',
    category: 'Professional services website',
    filter: 'Websites',
    url: 'https://prime-ledger-accounting.vercel.app/',
    description: 'A polished professional-services site that makes accounting support simple to navigate.',
    tone: '#aabdf6',
    brief: 'Help a professional practice look established online and guide visitors toward the right service enquiry.',
    outcome: 'A calm, organised website with clear service structure and contact paths.',
    localImage: '/images/portfolio/prime-ledger.jpg',
  },
  {
    name: 'D-S Panel Shop',
    category: 'Automotive services website',
    filter: 'Websites',
    url: 'https://ds-panel-shop.vercel.app/',
    description: 'An automotive services website focused on repair expertise and straightforward enquiries.',
    tone: '#ee5d4d',
    brief: 'Turn a panel shop’s expertise into a simple digital front door for quotes and service enquiries.',
    outcome: 'A practical local-business site that leads with craft and contact.',
    localImage: '/images/portfolio/ds-panel-shop.jpg',
  },
  {
    name: 'Scatterlings of Africa',
    category: 'E-commerce',
    filter: 'E-commerce',
    url: 'https://scatterlingsofafrica.shop/',
    description: 'A richly branded online shop designed to let an expressive product catalogue lead.',
    tone: '#d19e66',
    brief: 'Build an online store that feels as distinctive as the products, without sacrificing shopping clarity.',
    outcome: 'A branded commerce experience with catalogue-first browsing.',
    localImage: '/images/portfolio/scatterlings.jpg',
  },
  {
    name: 'The Standard Barber',
    category: 'Local business website',
    filter: 'Websites',
    url: 'https://the-standard-barber.vercel.app/',
    description: 'A sharp local-business website for services, atmosphere and booking intent.',
    tone: '#e8d7b1',
    brief: 'Capture the feel of a barber shop online and make it easy for people to take the next step.',
    outcome: 'A characterful local site tuned for atmosphere and conversion.',
    localImage: '/images/portfolio/standard-barber.jpg',
  },
  {
    name: 'ECG TJNC Cape Town',
    category: 'Church & community website',
    filter: 'Websites',
    url: 'https://ecg-church.vercel.app/',
    description: 'A community hub organised around events, ministries, service times and livestream access.',
    tone: '#bc93ff',
    brief: 'Organise church life online so visitors can find times, ministries and livestreams quickly.',
    outcome: 'A clear community hub with practical navigation for members and newcomers.',
    localImage: '/images/portfolio/ecg-church.jpg',
  },
  {
    name: 'Company Partners',
    category: 'Corporate website',
    filter: 'Websites',
    url: 'https://company-partners-six.vercel.app/',
    description: 'A structured corporate website that presents services and business information with clarity.',
    tone: '#7cb9ee',
    brief: 'Present a corporate services business with a clean information hierarchy and professional tone.',
    outcome: 'A structured corporate presence that is easy to navigate.',
    localImage: '/images/portfolio/company-partners.jpg',
  },
  {
    name: 'TapNGo Verify',
    category: 'Software product marketing',
    filter: 'Web Apps',
    url: 'https://tapngoverify.vercel.app/',
    description: 'A focused product marketing site introducing a digital verification experience.',
    tone: '#6ee7ce',
    brief: 'Introduce a verification product quickly, with enough clarity for prospects to understand the value.',
    outcome: 'A focused product marketing site with a clear call to explore further.',
    localImage: '/images/portfolio/tapngo.jpg',
  },
  {
    name: 'HoopZone',
    category: 'Sports web app',
    filter: 'Web Apps',
    url: 'https://thebasketballapp.vercel.app/',
    description: 'A sign-in-led basketball product experience for players and the wider hoops community.',
    tone: '#ff7d32',
    brief: 'Shape a product entry experience for a basketball community app that feels energetic and usable.',
    outcome: 'A sign-in-led product surface ready for players and community use.',
    action: 'Open App',
    localImage: '/images/portfolio/hoopzone.jpg',
  },
  {
    name: 'HidiJobs',
    category: 'Jobs marketplace website',
    filter: 'Websites',
    url: 'https://hidijobs.com/',
    description: 'A jobs marketplace website connecting opportunity seekers with employers through a clean, browsable experience.',
    tone: '#d6d2c7',
    brief: 'Create a clear digital home for a jobs platform so visitors understand the offer and can explore listings with confidence.',
    outcome: 'A marketplace-facing website with a distinctive brand mark and practical browsing intent.',
  },
]

export const featuredPortfolioNames = ['NewTech Global', 'ChikwamaPay', 'HoopZone'] as const

export function portfolioScreenshot(project: PortfolioProject) {
  if (project.localImage) return project.localImage
  return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(project.url)}?w=1400`
}
