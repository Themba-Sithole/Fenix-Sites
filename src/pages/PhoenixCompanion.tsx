import { useState } from 'react'

export function PhoenixCompanion() {
  const [burst, setBurst] = useState(false)

  const ignite = () => {
    setBurst(true)
    window.setTimeout(() => setBurst(false), 900)
  }

  return (
    <div className="phoenix-flight" data-burst={burst}>
      <div className="phoenix-flight-glow" aria-hidden="true" />
      <svg className="phoenix-flight-svg" viewBox="0 0 480 480" role="img" aria-label="Golden phoenix in flight">
        <defs>
          <linearGradient id="flight-gold" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#fff1b2" />
            <stop offset=".35" stopColor="#e8b85d" />
            <stop offset=".7" stopColor="#a96e26" />
            <stop offset="1" stopColor="#e58b39" />
          </linearGradient>
          <radialGradient id="flight-core">
            <stop stopColor="#ffdd8a" stopOpacity=".5" />
            <stop offset="1" stopColor="#ff7a1f" stopOpacity="0" />
          </radialGradient>
          <g id="flight-wing">
            {Array.from({ length: 10 }, (_, n) => {
              const x = 35 + n * 16
              const y = 110 + n * 9
              return (
                <path
                  key={n}
                  d={`M 226 ${202 + n * 5} Q ${x + 48} ${y + 67} ${x} ${y - 28} Q ${x + 17} ${y + 70} 226 ${221 + n * 6} Z`}
                  fill="url(#flight-gold)"
                  stroke="#ffe1a4"
                  strokeWidth=".65"
                  opacity={1 - n * 0.045}
                />
              )
            })}
          </g>
        </defs>
        <circle cx="240" cy="240" r="175" fill="url(#flight-core)" />
        <g className="phoenix-flight-wings">
          <g className="phoenix-flight-wing phoenix-flight-wing--left">
            <use href="#flight-wing" />
          </g>
          <g className="phoenix-flight-wing phoenix-flight-wing--right">
            <use href="#flight-wing" transform="translate(480 0) scale(-1 1)" />
          </g>
        </g>
        <path d="M240 108 Q270 132 247 159 L269 151 251 178 Q270 212 249 266 L240 301 231 266 Q210 212 229 178 Q210 150 240 108Z" fill="url(#flight-gold)" stroke="#fff2c2" strokeWidth="1.2" />
        {[0, 1, 2, 3, 4].map((n) => (
          <path key={n} d={`M 240 275 Q ${188 + n * 26} 343 ${190 + n * 25} ${405 - Math.abs(2 - n) * 12} L 240 298 Z`} fill="url(#flight-gold)" stroke="#d39547" strokeWidth=".7" />
        ))}
        <path d="M240 126 L240 289 M225 223 L240 243 255 223" stroke="#fff4c8" strokeWidth="1" opacity=".75" />
      </svg>
      <button type="button" className="phoenix-flight-trigger" onClick={ignite} aria-label="Ignite the golden phoenix" />
    </div>
  )
}
