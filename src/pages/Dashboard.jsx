import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProgress } from '../store/useProgress'
import { getKnowledgeData } from '../utils/db'
import artworkSrc from '../assets/artwork.png'
import './Dashboard.css'

export default function Dashboard() {
  const observerRef = useRef(null)
  const {
    xp,
    level,
    rank,
    username,
    completedLessons,
    streak,
    mapVisited,
    factsRead
  } = useProgress()

  const [overview, setOverview] = useState('')
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const overviewData = await getKnowledgeData('overview.json')
        const lessonsData = await getKnowledgeData('lessons.json')
        setOverview(overviewData.overview || '')
        setLessons(lessonsData || [])
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [])

  useEffect(() => {
    if (loading) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observerRef.current.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
      observerRef.current.observe(el)
    })

    return () => observerRef.current?.disconnect()
  }, [loading])

  if (loading) {
    return (
      <div className="dashboard-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка данных...
      </div>
    )
  }

  // Calculate lesson status dynamically
  const totalLessons = lessons.length
  const lessonsCompletedCount = completedLessons.length
  const progress = totalLessons > 0 ? Math.round((lessonsCompletedCount / totalLessons) * 100) : 0

  // The first uncompleted lesson is current. The rest are either completed or locked.
  // The first 5 are unlocked by default. Since there are exactly 5 in lessons.json, they are all unlocked.
  const processedLessons = lessons.map((lesson, idx) => {
    const completed = completedLessons.includes(lesson.id)
    // A lesson is current if it's the first uncompleted one
    const isFirstUncompleted = !completed && lessons.slice(0, idx).every(l => completedLessons.includes(l.id))
    const current = isFirstUncompleted || (completedLessons.length === totalLessons && idx === totalLessons - 1)
    
    // Unlocked logic: first 5 are unlocked. Any index >= 5 is locked unless the previous is completed.
    const locked = idx >= 5 && !completed && (idx > 0 && !completedLessons.includes(lessons[idx - 1].id))

    return {
      ...lesson,
      completed,
      current,
      locked
    }
  })

  const currentLesson = processedLessons.find(l => l.current) || processedLessons[0]

  return (
    <div className="dashboard">
      {/* Hero Section */}
      <section className="dash-hero">
        <div className="dash-hero-artwork">
          <img src={artworkSrc} alt="" className="dash-hero-artwork-img" />
          <div className="dash-hero-artwork-fade" />
        </div>
        <div className="dash-hero-content">
          <p className="dash-hero-greeting animate-fade-in-up">
            Добро пожаловать, {rank}
          </p>
          <h1 className="dash-hero-name animate-fade-in-up stagger-1">
            {username || 'Путешественник'}
          </h1>
          <p className="dash-hero-subtitle animate-fade-in-up stagger-2">
            {overview || 'Продолжайте своё путешествие по истории Золотой Орды'}
          </p>
          <div className="dash-hero-progress animate-fade-in-up stagger-3">
            <div className="dash-hero-progress-info">
              <span>Общий прогресс обучения</span>
              <span className="text-accent">{progress}%</span>
            </div>
            <div className="dash-hero-progress-bar">
              <div className="dash-hero-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="dash-features">
        <div className="dash-features-grid">
          <Link to="/learning" className="dash-feature-card glass-card glass-card-interactive reveal-on-scroll">
            <div className="dash-feature-icon dash-feature-icon--learn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
              </svg>
            </div>
            <div className="dash-feature-content">
              <h3 className="dash-feature-title">Продолжить обучение</h3>
              <p className="dash-feature-desc">
                {currentLesson ? currentLesson.title : 'Начните первый урок'}
              </p>
            </div>
            <div className="dash-feature-meta">
              <span className="dash-feature-badge">{lessonsCompletedCount}/{totalLessons}</span>
            </div>
            <div className="dash-feature-arrow">→</div>
          </Link>

          <Link to="/map" className="dash-feature-card glass-card glass-card-interactive reveal-on-scroll" style={{ animationDelay: '100ms' }}>
            <div className="dash-feature-icon dash-feature-icon--map">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                <line x1="8" y1="2" x2="8" y2="18" />
                <line x1="16" y1="6" x2="16" y2="22" />
              </svg>
            </div>
            <div className="dash-feature-content">
              <h3 className="dash-feature-title">Интерактивная карта</h3>
              <p className="dash-feature-desc">Исследуйте города и маршруты Орды</p>
            </div>
            <div className="dash-feature-meta">
              <span className="dash-feature-badge">{mapVisited.length} точек</span>
            </div>
            <div className="dash-feature-arrow">→</div>
          </Link>

          <Link to="/ai" className="dash-feature-card glass-card glass-card-interactive reveal-on-scroll dash-feature-card--ai" style={{ animationDelay: '200ms' }}>
            <div className="dash-feature-icon dash-feature-icon--ai">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a7 7 0 017 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 01-2 2h-4a2 2 0 01-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 017-7z" />
                <line x1="9" y1="22" x2="15" y2="22" />
                <line x1="12" y1="17" x2="12" y2="22" />
              </svg>
            </div>
            <div className="dash-feature-content">
              <h3 className="dash-feature-title">ИИ-историк</h3>
              <p className="dash-feature-desc">Задайте вопрос о Золотой Орде</p>
            </div>
            <div className="dash-feature-meta">
              <span className="dash-feature-badge">Активен</span>
            </div>
            <div className="dash-feature-arrow">→</div>
          </Link>
        </div>
      </section>

      {/* Learning Journey Preview */}
      <section className="dash-journey reveal-on-scroll">
        <div className="dash-section-header">
          <div>
            <h2 className="dash-section-title">Ваш путь обучения</h2>
            <p className="dash-section-subtitle">Модуль 1: Основание и расцвет</p>
          </div>
          <Link to="/learning" className="ghost-button">
            Все уроки
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        </div>

        <div className="dash-journey-track">
          {processedLessons.map((lesson, index) => (
            <Link
              to={lesson.locked ? '#' : `/lesson/${lesson.id}`}
              key={lesson.id}
              className={`dash-journey-node ${lesson.completed ? 'dash-journey-node--done' : ''} ${lesson.current ? 'dash-journey-node--current' : ''} ${lesson.locked ? 'dash-journey-node--locked' : ''}`}
              style={{ pointerEvents: lesson.locked ? 'none' : 'auto', textDecoration: 'none' }}
            >
              {index > 0 && (
                <div className={`dash-journey-connector ${processedLessons[index - 1].completed ? 'dash-journey-connector--done' : ''}`} />
              )}
              <div className="dash-journey-circle">
                {lesson.completed ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : lesson.locked ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                ) : (
                  <span className="dash-journey-number">{index + 1}</span>
                )}
              </div>
              <span className="dash-journey-label">{lesson.title}</span>
              {lesson.current && <span className="dash-journey-current-tag">Текущий</span>}
            </Link>
          ))}
        </div>
      </section>

      {/* Stats Row */}
      <section className="dash-stats reveal-on-scroll">
        <div className="dash-stat glass-card">
          <span className="dash-stat-value">{streak}</span>
          <span className="dash-stat-label">дней подряд</span>
        </div>
        <div className="dash-stat glass-card">
          <span className="dash-stat-value">{factsRead}</span>
          <span className="dash-stat-label">фактов открыто</span>
        </div>
        <div className="dash-stat glass-card">
          <span className="dash-stat-value">{xp.toLocaleString()}</span>
          <span className="dash-stat-label">очков опыта</span>
        </div>
        <div className="dash-stat glass-card">
          <span className="dash-stat-value">{level}</span>
          <span className="dash-stat-label">уровень</span>
        </div>
      </section>
    </div>
  )
}
