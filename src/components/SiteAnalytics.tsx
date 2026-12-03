import { useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'

/**
 * Public analytics:
 * - Vercel Web Analytics (enabled in the project dashboard; package ships with the site)
 * - Optional GA4 when VITE_GA_MEASUREMENT_ID is set
 */
export function SiteAnalytics() {
  useEffect(() => {
    const id = import.meta.env.VITE_GA_MEASUREMENT_ID
    if (!id || document.getElementById('fenix-ga')) return
    const script = document.createElement('script')
    script.id = 'fenix-ga'
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
    document.head.appendChild(script)
    const boot = document.createElement('script')
    boot.id = 'fenix-ga-boot'
    boot.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)},{anonymize_ip:true});`
    document.head.appendChild(boot)
  }, [])

  return <Analytics />
}
