import { useEffect, useRef, useState } from 'react'
import type { Application, SPEObject } from '@splinetool/runtime'

const sceneUrl = 'https://prod.spline.design/aWiAQXP4liy51ZEe/scene.splinecode'
const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n))
const ease = (n: number) => n * n * (3 - 2 * n)

export function PhoenixCompanion({ home, route, hidden, onChat }: { home: boolean; route: string; hidden: boolean; onChat: () => void }) {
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
  const clickStart = useRef(0)
  const homeRef = useRef(home)
  const hiddenRef = useRef(hidden)
  const visitedHero = useRef(home)
  if (home) visitedHero.current = true
  homeRef.current = home
  hiddenRef.current = hidden

  useEffect(() => {
    const media = window.matchMedia('(min-width: 769px) and (prefers-reduced-motion: no-preference)')
    const sync = () => setEnabled(media.matches && visitedHero.current)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [home])

  useEffect(() => {
    if (!enabled || !canvas.current) return
    let disposed = false
    let app: Application | undefined
    setReady(false)
    const element = canvas.current
    const lost = (event: Event) => {
      event.preventDefault()
      if (!disposed) setReady(false)
    }
    element.addEventListener('webglcontextlost', lost)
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
        root.current = app.findObjectByName('Phoenix') ?? app.findObjectById('914d2809-d2ad-46bd-9080-3abc2f95cc99')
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
      element.removeEventListener('webglcontextlost', lost)
      app?.dispose()
    }
  }, [enabled])

  useEffect(() => {
    const app = runtime.current
    if (!ready || !app) return
    const sync = () => {
      if (document.hidden || hiddenRef.current) app.stop()
      else app.play()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [ready, hidden])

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
    let current: { x: number; y: number; scale: number; angle: number } | undefined
    const pointer = { x: 0, y: 0 }
    const trackPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / Math.max(1, innerWidth) - .5) * 2
      pointer.y = (e.clientY / Math.max(1, innerHeight) - .5) * 2
    }
    window.addEventListener('pointermove', trackPointer, { passive: true })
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
      const progress = hero ? ease(clamp(y / Math.max(1, hero.height * .72))) : 1
      const moving = transitioning || now - lastMotion < 220
      const size = Math.min(150, Math.max(100, window.innerWidth * .095))
      const heroSize = hero ? Math.min(hero.width * .95, hero.height * 1.04, 690) : size
      const displaySize = heroSize * (1 - progress) + size * progress
      const tx = window.innerWidth - size - 16
      const ty = window.innerHeight - size - 26
      const x = hero ? (hero.left + (hero.width - heroSize) / 2) * (1 - progress) + tx * progress : tx
      const top = hero ? (hero.top + (hero.height - heroSize) / 2) * (1 - progress) + ty * progress : ty
      const arc = 72 * Math.sin(progress * Math.PI)
      const sweep = transitioning ? 42 * Math.sin(clamp((transitionUntil.current - now) / 850) * Math.PI) : 0
      const bob = Math.sin(now / 750) * (progress > .1 ? 3 : 6)
      const clickProgress = now < clickUntil.current ? clamp((now - clickStart.current) / (clickUntil.current - clickStart.current)) : 0
      const clickLift = clickProgress > 0 ? Math.sin(clickProgress * Math.PI) : 0
      const target = {
        x: x - sweep - arc + pointer.x * 12 * (1 - progress),
        y: top + bob - arc * .4 - 28 * clickLift + pointer.y * 7 * (1 - progress),
        scale: displaySize / 640 * (1 + .08 * clickLift),
        angle: (moving ? (direction === 'up' ? -7 : 7) : 0) * progress + (1 - progress) * pointer.x * 2,
      }
      const mix = 1 - Math.exp(-dt / 100)
      if (!current) current = target
      else for (const key of ['x', 'y', 'scale', 'angle'] as const) current[key] += (target[key] - current[key]) * mix
      if (el) {
        el.style.transform = `translate3d(${current.x}px,${current.y}px,0) scale(${current.scale}) rotate(${current.angle}deg)`
        el.dataset.mode = progress >= .995 ? 'docked' : progress < .2 ? 'hero' : 'flight'
        el.dataset.burst = clickLift > .05 ? 'true' : 'false'
        el.style.setProperty('--flight-opacity', String(progress > .9 && !moving ? .82 : 1))
      }
      const mode = moving && (progress > .08 || transitioning) ? 'TravelFlight' : 'HeroHover'
      const intensity = moving ? Math.min(1, Math.abs(dy) / dt * .45 + (transitioning ? .65 : .13)) : 0
      const app = runtime.current
      if (app && !hiddenRef.current && !document.hidden && now >= clickUntil.current) {
        if (mode !== previousMode && 'phoenixMode' in variables.current) app.setVariable('phoenixMode', mode)
        if (direction !== previousDirection && 'flightDirection' in variables.current) app.setVariable('flightDirection', direction)
        if (Math.abs(intensity - previousIntensity) > .12 && 'flightIntensity' in variables.current) {
          app.setVariable('flightIntensity', intensity)
          previousIntensity = intensity
        }
        previousMode = mode
        previousDirection = direction
      } else if (now < clickUntil.current) previousMode = ''
      lastY = y
      lastTime = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', trackPointer)
    }
  }, [ready, enabled])

  useEffect(() => {
    if (previousRoute.current !== route) {
      transitionUntil.current = performance.now() + 850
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
    if (!home || window.scrollY > 120) { onChat(); return }
    const app = runtime.current
    if (!app || performance.now() < clickUntil.current) return
    const heroClick = home && window.scrollY < 120
    clickStart.current = performance.now()
    clickUntil.current = clickStart.current + (heroClick ? 5600 : 2700)
    if ('phoenixMode' in variables.current) app.setVariable('phoenixMode', heroClick ? 'HeroClick' : 'TravelClick')
    if ('phoenixClick' in variables.current) app.setVariable('phoenixClick', ++clickCount.current)
    else root.current?.emitEvent('mouseDown')
  }

  if (!enabled) return null
  return (
    <div ref={container} className="phoenix-companion" aria-hidden={!ready || hidden}
      style={{ width: 640, height: 640, transformOrigin: 'top left', visibility: ready && !hidden ? 'visible' : 'hidden' }}>
      <div className="phoenix-aura" aria-hidden="true" />
      <canvas ref={canvas} width={640} height={640} style={{ display: 'block', width: 640, height: 640, pointerEvents: 'none' }} />
      <button type="button" className="phoenix-interact" aria-label="Interact with the golden phoenix"
        disabled={!ready || hidden} onClick={interact} />
    </div>
  )
}
