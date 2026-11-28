import seo from './seo.json'
export const siteOrigin = seo.origin
export const pageSeo = seo.pages
export const siteName = seo.name
export type SeoPath = keyof typeof pageSeo
export type ServiceContent = {
  name: string
  heading: string
  intro: string
  inquiry: string
  sections: { heading: string; text?: string; items?: string[] }[]
  faq: { q: string; a: string }[]
}
export const servicePages = Object.entries(pageSeo).flatMap(([path, page]) =>
  'service' in page ? [{ path: path as SeoPath, ...page.service as ServiceContent }] : []
)
export function getServicePage(path: string) {
  return servicePages.find(page => page.path === path)
}

export function applySeo(path: SeoPath, indexable = true) {
  const page = pageSeo[path]
  const url = siteOrigin + path
  document.title = page.title
  function meta(attribute: 'name' | 'property', key: string, content: string) {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
    if (!element) {
      element = document.createElement('meta')
      element.setAttribute(attribute, key)
      document.head.appendChild(element)
    }
    element.content = content
  }
  meta('name', 'description', page.description)
  meta('name', 'application-name', siteName)
  meta('name', 'robots', indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow')
  for (const [key, value] of Object.entries({
    'og:title': page.title, 'og:description': page.description, 'og:url': url,
    'og:type': 'website', 'og:site_name': siteName, 'og:locale': 'en_ZA',
    'og:image': siteOrigin + '/images/fenix-sculpture.webp',
  })) meta('property', key, value)
  for (const [key, value] of Object.entries({
    'twitter:card': 'summary_large_image', 'twitter:title': page.title,
    'twitter:description': page.description, 'twitter:image': siteOrigin + '/images/fenix-sculpture.webp',
  })) meta('name', key, value)
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = url
  // Keep server-rendered page-specific structured data from becoming stale after SPA navigation.
  const schema = document.getElementById('fenix-schema')
  if (schema) {
    try {
      const data = JSON.parse(schema.textContent || '{}')
      const root = data['@graph']?.filter((entry: { '@type': string }) => ['Organization','WebSite'].includes(entry['@type'])) || []
      if (root.length) {
        const current = getServicePage(path)
        const graph = [...root, {'@type':'WebPage','@id':url+'#webpage',url,name:page.title,description:page.description,isPartOf:{'@id':siteOrigin+'/#website'},about:{'@id':siteOrigin+'/#organization'}}]
        if (path !== '/') {
          const labels: Record<string, string> = {'/services':'Services','/portfolio':'Portfolio','/about':'About','/contact':'Contact'}
          const crumbs = [{'@type':'ListItem',position:1,name:siteName,item:siteOrigin+'/'}]
          if (current) crumbs.push({'@type':'ListItem',position:2,name:'Services',item:siteOrigin+'/services'})
          crumbs.push({'@type':'ListItem',position:crumbs.length+1,name:current?.name || labels[path],item:url})
          graph.push({'@type':'BreadcrumbList',itemListElement:crumbs})
        }
        if (current) graph.push({'@type':'Service','@id':url+'#service',name:current.name,serviceType:current.name,url,description:page.description,provider:{'@id':siteOrigin+'/#organization'},areaServed:'Cape Town, South Africa'})
        if (path === '/services') for (const service of servicePages) graph.push({'@type':'Service',name:service.name,url:siteOrigin+service.path,provider:{'@id':siteOrigin+'/#organization'},areaServed:'Cape Town, South Africa'})
        schema.textContent = JSON.stringify({'@context':'https://schema.org','@graph':graph})
      }
    } catch { /* Keep existing structured data if an unexpected value is encountered. */ }
  }
}
