import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProgress } from '../store/useProgress'
import artworkSrc from '../assets/artwork.png'
import './Landing.css'

export default function Landing({ onEnter }) {
  const [name, setName] = useState('')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const navigate = useNavigate()
  const { setUsername, username, updateStreak } = useProgress()

  useEffect(() => {
    if (username) {
      setName(username)
    }
  }, [username])

  const handleStart = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setIsTransitioning(true)
    setUsername(name.trim())
    updateStreak()
    onEnter(name.trim())
    setTimeout(() => navigate('/dashboard'), 800)
  }

  return (
    <div className={`landing ${isTransitioning ? 'landing--exit' : ''}`}>
      {/* Artwork Hero */}
      <div className="landing-artwork">
        <img src={artworkSrc} alt="Golden Horde artwork" className="landing-artwork-img" />
        <div className="landing-artwork-overlay" />
        <div className="landing-artwork-gradient-bottom" />
        <div className="landing-artwork-gradient-radial" />
      </div>

      {/* Floating dust particles */}
      <div className="landing-particles" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <span
            key={i}
            className="landing-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${50 + Math.random() * 50}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${6 + Math.random() * 6}s`,
              width: `${1 + Math.random() * 2}px`,
              height: `${1 + Math.random() * 2}px`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="landing-content">
        <div className="landing-top">
          <div className="landing-logo animate-fade-in-up">
            <span className="landing-logo-mark">О</span>
            <span className="landing-logo-text">ORDAQUEST</span>
          </div>
          <p className="landing-subtitle animate-fade-in-up stagger-1">
            Интерактивное путешествие по истории Золотой Орды
          </p>
        </div>

        <div className="landing-center">
          <h1 className="landing-heading animate-fade-in-up stagger-2">
            Открой наследие<br />
            <span className="landing-heading-accent">Великой степи</span>
          </h1>
        </div>

        <form className="landing-form animate-fade-in-up stagger-3" onSubmit={handleStart}>
          <div className="landing-input-wrapper">
            <input
              type="text"
              className="landing-input"
              placeholder="Введите ваше имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              maxLength={30}
            />
          </div>
          <button
            type="submit"
            className="landing-button accent-button"
            disabled={!name.trim()}
          >
            Начать путешествие
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </form>
      </div>

      {/* Bottom fade line */}
      <div className="landing-bottom-line animate-fade-in stagger-4">
        <span className="landing-scroll-hint">Золотая Орда · XIII–XV век</span>
      </div>
    </div>
  )
}
