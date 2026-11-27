import { useEffect, useRef, useState } from 'react'

type FlightMode = 'HeroHover' | 'TravelFlight'
type FlightDirection = 'up' | 'down'

// One iframe stays mounted across public route changes. Scene rendering is
// independent of the optional parent control bridge.
export function PhoenixCompanion({ home, route, hidden }: { home: boolean; route: string; hidden: boolean }) {
  const rawUrl = import.meta.env.VITE_PHOENIX_SCENE_URL || 'https://my.spline.design/fenixsitesgoldenphoenix-QdgznZcUGwaDe2IaI0eusri3/'
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [published, setPublished] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  const container = useRef<HTMLDivElement>(null)
  const controls = useRef({ mode: 'HeroHover' as FlightMode, direction: 'down' as FlightDirection, intensity: 0 })
  const previousRoute = useRef(route)
  const transitionUntil = useRef(0)
  const homeRef = useRef(home)
  homeRef.current = home

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const sync = () => setEnabled(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  let url: URL | undefined
  try {
    const candidate = rawUrl ? new URL(rawUrl) : undefined
    if (candidate?.protocol === 'https:' && /(^|\.)spline\.design$/.test(candidate.hostname)) url = candidate
  } catch { /* Invalid export URL: keep the static artwork. */ }
  const sceneUrl = url?.href
  const origin = url?.origin

  useEffect(() => {
    if (!enabled || !sceneUrl) return
    let cancelled = false
    let timer: number | undefined
    const check = async () => {
      try {
        const response = await fetch(sceneUrl, { signal: AbortSignal.timeout(8000) })
        const html = await response.text()
        const publishing = /publishing your file|your spline file is almost ready|http-equiv=["']refresh/i.test(html)
        if (cancelled) return
        if (response.ok && !publishing && /<script\b/i.test(html)) {
          setPublished(true)
          return
        }
      } catch { /* The fallback remains available. */ }
      if (!cancelled) timer = window.setTimeout(check, 30000)
    }
    void check()
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [enabled, sceneUrl])

  useEffect(() => {
    setReady(false)
    setLoaded(false)
    if (!enabled || !published || !origin) return
    const send = (action: string, value?: string | number) => {
      frame.current?.contentWindow?.postMessage({ type: 'phoenix', action, value }, origin)
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.source === 'phoenix' && event.data?.type === 'state') {
        window.clearInterval(timer)
        setReady(true)
      }
    }
    window.addEventListener('message', onMessage)
    let attempts = 0
    const timer = window.setInterval(() => {
      if (++attempts > 30) { window.clearInterval(timer); return }
      send('setMode', controls.current.mode)
      send('setFlightDirection', controls.current.direction)
      send('setFlightIntensity', controls.current.intensity)
    }, 800)
    return () => {
      window.removeEventListener('message', onMessage)
      window.clearInterval(timer)
    }
  }, [enabled, published, origin, sceneUrl])

  useEffect(() => {
    if (!enabled || !published || !origin) return
    let raf = 0
    let lastSentIntensity = controls.current.intensity
    let lastY = window.scrollY
    let lastTime = performance.now()
    let lastMotion = lastTime
    const send = (action: string, value: string | number) =>
      frame.current?.contentWindow?.postMessage({ type: 'phoenix', action, value }, origin)
    const tick = (now: number) => {
      const el = container.current
      const y = window.scrollY
      const dy = y - lastY
      const dt = Math.max(1, now - lastTime)
      if (Math.abs(dy) > 0.5) lastMotion = now
      const transitioning = now < transitionUntil.current
      const hero = homeRef.current ? document.querySelector('.hero-sculpture')?.getBoundingClientRect() : undefined
      const progress = hero ? Math.min(1, Math.max(0, y / Math.max(1, hero.height * 0.8))) : 1
      const moving = transitioning || now - lastMotion < 180
      const size = Math.min(240, Math.max(120, window.innerWidth * 0.15))
      if (el) {
        const heroSize = hero ? Math.min(hero.width, hero.height) : size
        const displaySize = heroSize * (1 - progress) + size * progress
        const tx = window.innerWidth - size - 20
        const ty = Math.max(90, window.innerHeight * 0.57)
        const x = hero ? (hero.left + (hero.width - heroSize) / 2) * (1 - progress) + tx * progress : tx
        const top = hero ? (Math.max(0, hero.top) + (hero.height - heroSize) / 2) * (1 - progress) + ty * progress : ty
        el.style.width = '640px'
        el.style.height = '640px'
        el.style.transformOrigin = 'top left'
        el.style.transform = 'translate3d(' + (x - (transitioning ? 50 * Math.sin((transitionUntil.current - now) / 700 * Math.PI) : 0)) + 'px,' + top + 'px,0) scale(' + displaySize / 640 + ')'
        el.style.mixBlendMode = progress < 0.1 ? 'screen' : 'normal'
      }
      const nextMode: FlightMode = moving && (progress > 0.08 || transitioning) ? 'TravelFlight' : 'HeroHover'
      const direction: FlightDirection = dy < -0.5 ? 'up' : dy > 0.5 ? 'down' : controls.current.direction
      const intensity = moving ? Math.min(1, Math.abs(dy) / dt * 0.55 + (transitioning ? 0.65 : 0.15)) : 0
      if (nextMode !== controls.current.mode) send('setMode', nextMode)
      if (direction !== controls.current.direction) send('setFlightDirection', direction)
      if (Math.abs(intensity - lastSentIntensity) > 0.12 || intensity === 0 && lastSentIntensity !== 0) {
        send('setFlightIntensity', intensity)
        lastSentIntensity = intensity
      }
      controls.current = { mode: nextMode, direction, intensity }
      lastY = y
      lastTime = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [enabled, published, origin])

  useEffect(() => {
    if (previousRoute.current !== route) {
      transitionUntil.current = performance.now() + 700
      previousRoute.current = route
    }
  }, [route])

  useEffect(() => {
    if (!ready || !enabled || !home) return
    const hero = document.querySelector('.hero-sculpture')
    hero?.classList.add('phoenix-active')
    return () => hero?.classList.remove('phoenix-active')
  }, [ready, enabled, home])

  if (!enabled || !published || !sceneUrl) return null
  return (
    <div ref={container} className="phoenix-companion" aria-hidden={!loaded || hidden}
      style={{ width: 640, height: 640, visibility: loaded && !hidden ? 'visible' : 'hidden', mixBlendMode: 'screen' }}>
      <iframe ref={frame} src={sceneUrl} title="Animated golden phoenix"
        onLoad={() => setLoaded(true)} onError={() => setLoaded(false)}
        style={{ pointerEvents: loaded && !ready && !hidden ? 'auto' : 'none' }}
        tabIndex={loaded && !ready ? 0 : -1} allow="fullscreen" />
      <button type="button" className="phoenix-interact" aria-label="Interact with the golden phoenix"
        disabled={!ready || hidden}
        onClick={() => frame.current?.contentWindow?.postMessage({
          type: 'phoenix', action: 'setMode',
          value: home && window.scrollY < 120 ? 'HeroClick' : 'TravelClick',
        }, origin!)} />
    </div>
  )
}


