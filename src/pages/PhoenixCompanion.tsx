import { useEffect, useRef, useState } from 'react'
import type { Application, SPEObject } from '@splinetool/runtime'

const sceneUrl = 'https://prod.spline.design/aWiAQXP4liy51ZEe/scene.splinecode'

export function PhoenixCompanion({ home, route, hidden }: { home: boolean; route: string; hidden: boolean }) {
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const container = useRef<HTMLDivElement>(null)
  const runtime = useRef<Application | null>(null)
  const root = useRef<SPEObject | undefined>(undefined)
  const variables = useRef<Record<string, string | number | boolean>>({})
  const clickCount = useRef(0)
  const previousRoute = useRef(route)
  const transitionUntil = useRef(0)
  const clickUntil = useRef(0)
  const homeRef = useRef(home)
  const hiddenRef = useRef(hidden)
  homeRef.current = home
  hiddenRef.current = hidden

  useEffect(() => {
    const media = window.matchMedia('(min-width: 769px) and (prefers-reduced-motion: no-preference)')
    const sync = () => setEnabled(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!enabled || !canvas.current) return
    let disposed = false
    let app: Application | undefined
    setReady(false)
    const element = canvas.current
    const load = async () => {
      try {
        const { Application } = await import('@splinetool/runtime')
        if (disposed) return
        app = new Application(element, { renderOnDemand: false, htmlContentMode: 'sandbox' })

        await app.load(sceneUrl)
        if (disposed) return
        app.setSize(640, 640)
        app.setBackgroundColor('rgba(0,0,0,0)')
        variables.current = app.getVariables()
        root.current = app.findObjectByName('Phoenix') ??
          app.findObjectById('914d2809-d2ad-46bd-9080-3abc2f95cc99')
        runtime.current = app
        setReady(true)
      } catch {
        if (!disposed) setReady(false)
        app?.dispose()
        app = undefined
      }
    }
    void load()
    return () => {
      disposed = true
      runtime.current = null
      root.current = undefined
      app?.dispose()
    }
  }, [enabled])

  useEffect(() => {
    if (!ready || !enabled) return
    let raf = 0
    let lastY = window.scrollY
    let lastTime = performance.now()
    let lastMotion = -Infinity
    let previousMode = ''
    let previousDirection = ''
    let direction = 'down'
    let previousIntensity = -1
    const tick = (now: number) => {
      const el = container.current
      const y = window.scrollY
      const dy = y - lastY
      const dt = Math.max(1, now - lastTime)
      const transitioning = now < transitionUntil.current
      if (Math.abs(dy) > 0.5) {
        lastMotion = now
        direction = dy < 0 ? 'up' : 'down'
      }
      const hero = homeRef.current ? document.querySelector('.hero-sculpture')?.getBoundingClientRect() : undefined
      const progress = hero ? Math.min(1, Math.max(0, y / Math.max(1, hero.height * 0.8))) : 1
      const moving = transitioning || now - lastMotion < 180
      const size = Math.min(240, Math.max(120, window.innerWidth * 0.15))
      const heroSize = hero ? Math.min(hero.width, hero.height) : size
      const displaySize = heroSize * (1 - progress) + size * progress
      const tx = window.innerWidth - size - 20
      const ty = Math.max(90, window.innerHeight * 0.57)
      const x = hero ? (hero.left + (hero.width - heroSize) / 2) * (1 - progress) + tx * progress : tx
      const top = hero ? (Math.max(0, hero.top) + (hero.height - heroSize) / 2) * (1 - progress) + ty * progress : ty
      const sweep = transitioning ? 50 * Math.sin((transitionUntil.current - now) / 700 * Math.PI) : 0
      const bob = Math.sin(now / 550) * (progress > 0.1 ? 5 : 3)
      if (el) {
        el.style.transform = 'translate3d(' + (x - sweep) + 'px,' + (top + bob) + 'px,0) scale(' + displaySize / 640 + ')'
      }
      const mode = moving && (progress > 0.08 || transitioning) ? 'TravelFlight' : 'HeroHover'
      const intensity = moving ? Math.min(1, Math.abs(dy) / dt * 0.55 + (transitioning ? 0.65 : 0.15)) : 0
      const app = runtime.current
      if (app && !hiddenRef.current && now >= clickUntil.current) {
        if (mode !== previousMode && 'phoenixMode' in variables.current) app.setVariable('phoenixMode', mode)
        if (direction !== previousDirection && 'flightDirection' in variables.current) app.setVariable('flightDirection', direction)
        if (Math.abs(intensity - previousIntensity) > 0.12 && 'flightIntensity' in variables.current) {
          app.setVariable('flightIntensity', intensity)
          previousIntensity = intensity
        }
        previousMode = mode
        previousDirection = direction
      }
      lastY = y
      lastTime = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ready, enabled])

  useEffect(() => {
    if (previousRoute.current !== route) {
      transitionUntil.current = performance.now() + 700
      previousRoute.current = route
    }
  }, [route])

  useEffect(() => {
    if (!ready || !enabled || !home || hidden) return
    const hero = document.querySelector('.hero-sculpture')
    hero?.classList.add('phoenix-active')
    return () => hero?.classList.remove('phoenix-active')
  }, [ready, enabled, home, hidden])

  const interact = () => {
    const app = runtime.current
    if (!app || performance.now() < clickUntil.current) return
    const heroClick = home && window.scrollY < 120
    clickUntil.current = performance.now() + (heroClick ? 5600 : 2700)
    if ('phoenixMode' in variables.current) app.setVariable('phoenixMode', heroClick ? 'HeroClick' : 'TravelClick')
    if ('phoenixClick' in variables.current) app.setVariable('phoenixClick', ++clickCount.current)
    else root.current?.emitEvent('mouseDown')
  }

  if (!enabled) return null
  return (
    <div ref={container} className="phoenix-companion" aria-hidden={!ready || hidden}
      style={{ width: 640, height: 640, transformOrigin: 'top left', visibility: ready && !hidden ? 'visible' : 'hidden' }}>
      <canvas ref={canvas} width={640} height={640} style={{ display: 'block', width: 640, height: 640, pointerEvents: 'none' }} />
      <button type="button" className="phoenix-interact" aria-label="Interact with the golden phoenix"
        disabled={!ready || hidden} onClick={interact} />
    </div>
  )
}


