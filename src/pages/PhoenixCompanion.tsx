import { useEffect, useRef, useState } from 'react'
import type { Application, SPEObject } from '@splinetool/runtime'

const sceneUrl = 'https://prod.spline.design/aWiAQXP4liy51ZEe/scene.splinecode'
const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n))

// The phoenix belongs to the homepage hero only. It never docks or follows the page.
export function PhoenixCompanion() {
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)
  const [burst, setBurst] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const container = useRef<HTMLDivElement>(null)
  const visual = useRef<HTMLDivElement>(null)
  const runtime = useRef<Application | null>(null)
  const root = useRef<SPEObject | undefined>(undefined)
  const variables = useRef<Record<string, string | number | boolean>>({})
  const clickCount = useRef(0)
  const clickUntil = useRef(0)
  const burstTimeout = useRef<number>(0)
  const pointer = useRef({ x: 0, y: 0 })
  const inView = useRef(true)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 769px) and (prefers-reduced-motion: no-preference)')
    const sync = () => setEnabled(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!enabled || !canvas.current || !container.current) return
    let disposed = false
    let app: Application | undefined
    setReady(false)
    setBurst(false)
    clickUntil.current = 0
    pointer.current = { x: 0, y: 0 }
    const element = canvas.current
    const stage = container.current
    const lost = () => { if (!disposed) setReady(false) }
    element.addEventListener('webglcontextlost', lost)
    const resize = () => {
      if (!app || disposed) return
      const w = Math.max(1, Math.round(stage.clientWidth))
      const h = Math.max(1, Math.round(stage.clientHeight))
      app.setSize(w, h)
    }
    const syncPlayback = () => {
      if (!app || disposed) return
      if (document.hidden || !inView.current) app.stop()
      else app.play()
    }
    const observer = new IntersectionObserver(entries => {
      inView.current = entries[0]?.isIntersecting ?? false
      syncPlayback()
    }, { rootMargin: '70px' })
    observer.observe(stage)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(stage)
    document.addEventListener('visibilitychange', syncPlayback)
    const load = async () => {
      try {
        const { Application } = await import('@splinetool/runtime')
        if (disposed) return
        app = new Application(element, { renderOnDemand: false, htmlContentMode: 'sandbox' })
        await app.load(sceneUrl)
        if (disposed) return
        app.setBackgroundColor('rgba(0,0,0,0)')
        resize()
        variables.current = app.getVariables()
        root.current = app.findObjectByName('Phoenix') ?? app.findObjectById('914d2809-d2ad-46bd-9080-3abc2f95cc99')
        runtime.current = app
        if ('phoenixMode' in variables.current) app.setVariable('phoenixMode', 'HeroHover')
        if ('flightIntensity' in variables.current) app.setVariable('flightIntensity', 0.12)
        setReady(true)
        syncPlayback()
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
      document.removeEventListener('visibilitychange', syncPlayback)
      observer.disconnect()
      resizeObserver.disconnect()
      window.clearTimeout(burstTimeout.current)
      app?.dispose()
    }
  }, [enabled])

  useEffect(() => {
    if (!ready || !enabled) return
    const hero = container.current?.closest('.hero-sculpture')
    hero?.classList.add('phoenix-active')
    let raf = 0
    let frame = 0
    const position = { x: 0, y: 0 }
    let lastIntensity = -1
    let lastDirection = ''
    const tick = () => {
      const target = pointer.current
      position.x += (target.x - position.x) * .07
      position.y += (target.y - position.y) * .07
      if (visual.current) visual.current.style.transform = `translate3d(${position.x * 15}px,${position.y * 9}px,0)`
      const app = runtime.current
      if (app && ++frame % 8 === 0 && inView.current && !document.hidden && performance.now() >= clickUntil.current) {
        const intensity = clamp(Math.hypot(position.x, position.y) * .68 + .10, 0, .78)
        const direction = position.x < 0 ? 'down' : 'up'
        if (Math.abs(intensity - lastIntensity) > .075 && 'flightIntensity' in variables.current) {
          app.setVariable('flightIntensity', intensity)
          lastIntensity = intensity
        }
        if (direction !== lastDirection && 'flightDirection' in variables.current) {
          app.setVariable('flightDirection', direction)
          lastDirection = direction
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); hero?.classList.remove('phoenix-active') }
  }, [ready, enabled])

  const interact = () => {
    const app = runtime.current
    if (!app || performance.now() < clickUntil.current) return
    clickUntil.current = performance.now() + 1800
    setBurst(true)
    window.clearTimeout(burstTimeout.current)
    burstTimeout.current = window.setTimeout(() => {
      setBurst(false)
      if (runtime.current === app && 'phoenixMode' in variables.current) {
        app.setVariable('phoenixMode', 'HeroHover')
      }
    }, 1800)
    if ('phoenixClick' in variables.current) app.setVariable('phoenixClick', ++clickCount.current)
    else if ('phoenixMode' in variables.current) app.setVariable('phoenixMode', 'HeroClick')
    else root.current?.emitEvent('mouseDown')
  }

  if (!enabled) return null
  return (
    <div ref={container} className="phoenix-hero-live" data-burst={burst} data-ready={ready}
      onPointerMove={event => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1), y: clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1) }
      }}
      onPointerLeave={() => { pointer.current = { x:0, y:0 } }}>
      <div className="phoenix-hero-light" aria-hidden="true" />
      <div ref={visual} className="phoenix-hero-canvas"><canvas ref={canvas} aria-hidden="true" /></div>
      <button type="button" className="phoenix-hero-trigger" disabled={!ready} onClick={interact} aria-label="Ignite the golden phoenix" />
    </div>
  )
}
