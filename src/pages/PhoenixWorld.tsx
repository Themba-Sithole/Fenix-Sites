import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './PhoenixWorld.css'

// Coarse geographic outlines are sampled on a sphere centred on Africa.
const land = [
  [[-17,15],[-16,28],[-6,36],[10,37],[23,33],[32,31],[35,21],[44,12],[51,12],[49,3],[42,-3],[40,-15],[35,-25],[27,-34],[19,-35],[12,-18],[9,-6],[9,4],[1,6],[-9,5]],
  [[-10,36],[-9,44],[-2,44],[-5,49],[5,52],[9,55],[5,60],[18,71],[31,70],[24,60],[40,68],[60,72],[95,77],[140,70],[177,65],[165,52],[143,48],[129,34],[120,29],[109,21],[105,10],[101,5],[94,18],[86,21],[80,8],[75,14],[69,25],[59,25],[51,30],[55,18],[44,12],[35,29],[27,37],[22,40],[23,35],[15,38],[12,44],[8,43],[3,41]],
  [[-81,12],[-70,12],[-60,8],[-49,0],[-35,-6],[-40,-20],[-54,-37],[-66,-55],[-74,-50],[-72,-28],[-81,-5]],
  [[-168,64],[-146,71],[-108,74],[-83,68],[-61,59],[-53,48],[-70,42],[-81,29],[-82,24],[-90,30],[-96,18],[-78,9],[-84,8],[-105,20],[-125,48],[-142,59]],
  [[-73,77],[-43,83],[-18,77],[-25,69],[-44,59],[-53,67]],
  [[-10,50],[-5,59],[0,53]], [[43,-25],[49,-13],[50,-18],[46,-25]],
]

function onLand(x: number, y: number) {
  return land.some(polygon => {
    let inside = false
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [ax, ay] = polygon[i], [bx, by] = polygon[j]
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
    }
    return inside
  })
}

function drawGlobe(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const radians = Math.PI / 180
  const tilt = 16 * radians
  ctx.clearRect(0, 0, 640, 640)
  for (let lat = -86; lat <= 86; lat += 2) {
    const latitude = lat * radians
    for (let lon = -180; lon < 180; lon += 2 / Math.cos(latitude)) {
      const longitude = (lon - 17) * radians
      const depth = Math.cos(latitude) * Math.cos(longitude)
      const z = Math.sin(latitude) * Math.sin(tilt) + depth * Math.cos(tilt)
      if (z <= 0 || !onLand(lon, lat)) continue
      const x = Math.cos(latitude) * Math.sin(longitude)
      const y = Math.sin(latitude) * Math.cos(tilt) - depth * Math.sin(tilt)
      ctx.fillStyle = 'rgba(255,194,94,' + (.27 + z * .56) + ')'
      ctx.beginPath()
      ctx.arc(320 + 312 * x, 320 - 312 * y, 1.1 + z * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

export function PhoenixWorld() {
  const globe = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (globe.current) drawGlobe(globe.current)
    const stage = layer.current?.parentElement
    if (!stage) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function reset() {
      stage?.style.removeProperty('--world-x')
      stage?.style.removeProperty('--world-y')
    }
    function move(event: PointerEvent) {
      if (motion.matches || event.pointerType === 'touch' || !stage) return
      const rect = stage.getBoundingClientRect()
      stage.style.setProperty('--world-x', ((event.clientX - rect.left) / rect.width - .5) * 18 + 'px')
      stage.style.setProperty('--world-y', ((event.clientY - rect.top) / rect.height - .5) * 12 + 'px')
    }
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    return () => {
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', reset)
      reset()
    }
  }, [])
  return <>
    <div className="phoenix-world" ref={layer} aria-hidden="true">
      <div className="world-globe"><canvas width="640" height="640" ref={globe} /></div>
      <div className="world-trail" /><div className="world-mountain" /><div className="world-landing" />
    </div>
    <nav className="world-services" aria-label="Explore Fenix services">
      <Link to="/website-design-cape-town" className="world-panel world-web">
        <span aria-hidden="true" className="world-browser"><i/><i/><i/></span>
        <span aria-hidden="true" className="world-web-preview"/>
        <span className="world-label">Web design <b aria-hidden="true">↗</b></span>
      </Link>
      <Link to="/digital-marketing-cape-town" className="world-panel world-growth">
        <span className="world-label">Digital marketing <b aria-hidden="true">↗</b></span>
        <span className="world-chart" aria-hidden="true">{[20,32,29,48,57,74,92].map(h => <i key={h} style={{height: h + '%'}}/>)}</span>
      </Link>
      <Link to="/software-development-cape-town" className="world-panel world-code">
        <span aria-hidden="true" className="world-code-lines"><i/><i/><i/><i/></span>
        <span className="world-label">Software <b aria-hidden="true">↗</b></span>
      </Link>
    </nav>
  </>
}
