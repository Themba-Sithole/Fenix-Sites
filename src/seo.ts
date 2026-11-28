import seo from './seo.json'
export const siteOrigin = seo.origin
export const pageSeo = seo.pages
export type SeoPath = keyof typeof pageSeo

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
  meta('name', 'robots', indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow')
  for (const [key, value] of Object.entries({
    'og:title': page.title, 'og:description': page.description, 'og:url': url,
    'og:type': 'website', 'og:site_name': 'Fenix Sites', 'og:locale': 'en_ZA',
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
}
