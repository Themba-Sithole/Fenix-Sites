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
      <img
        className="phoenix-flight-mark"
        src="/images/fenix-phoenix.png"
        alt="Golden phoenix, the Fenix Sites mark"
        width="584"
        height="350"
      />
      <button type="button" className="phoenix-flight-trigger" onClick={ignite} aria-label="Ignite the golden phoenix" />
    </div>
  )
}
