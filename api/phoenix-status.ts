import type { VercelRequest, VercelResponse } from '@vercel/node'

const sceneUrl = 'https://my.spline.design/fenixsitesgoldenphoenix-QdgznZcUGwaDe2IaI0eusri3/'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ ready: false })
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=15')
  try {
    const response = await fetch(sceneUrl, { signal: AbortSignal.timeout(5000) })
    const html = await response.text()
    const publishing = /publishing your file|your spline file is almost ready|http-equiv=["']refresh/i.test(html)
    return res.status(200).json({ ready: response.ok && !publishing && /<script\b/i.test(html) })
  } catch {
    return res.status(200).json({ ready: false })
  }
}
