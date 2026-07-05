import React, { useEffect, useState } from 'react'
import './AmbientEffects.css'

export default function AmbientEffects() {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    // Generate 60 particles with random properties
    const newParticles = Array.from({ length: 60 }).map((_, i) => {
      const size = Math.random() * 3.5 + 1.2 // 1.2px to 4.7px
      const isBlurred = Math.random() > 0.55 // Some particles are softly blurred
      const startX = Math.random() * 100 // starting % width
      const startY = Math.random() * 100 // starting % height
      const duration = Math.random() * 25 + 30 // slow drift: 30s to 55s
      const delay = Math.random() * -55 // random start offset to avoid synchronicity
      const opacity = Math.random() * 0.08 + 0.04 // 0.04 to 0.12
      const driftX = Math.random() * 26 - 13 // -13vw to 13vw
      const driftY = -(Math.random() * 18 + 10) // -10vh to -28vh (gentle upward wind-blown sand)

      return {
        id: i,
        style: {
          width: `${size}px`,
          height: `${size}px`,
          left: `${startX}%`,
          top: `${startY}%`,
          filter: isBlurred ? 'blur(0.8px)' : 'none',
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          '--particle-opacity': opacity,
          '--drift-x': `${driftX}vw`,
          '--drift-y': `${driftY}vh`
        }
      }
    })
    setParticles(newParticles)
  }, [])

  return (
    <div className="ambient-effects" aria-hidden="true">
      {/* 4. Cinematic Warm Light Gradient */}
      <div className="ambient-sunlight" />

      {/* 3. Floating Sand Particles */}
      <div className="ambient-particles">
        {particles.map((p) => (
          <div
            key={p.id}
            className={`ambient-particle ${p.id >= 40 ? 'particle-desktop' : p.id >= 20 ? 'particle-laptop' : ''}`}
            style={p.style}
          />
        ))}
      </div>
    </div>
  )
}
