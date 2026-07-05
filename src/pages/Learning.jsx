import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProgress } from '../store/useProgress'
import { getKnowledgeData } from '../utils/db'
import { Clock, BarChart } from 'lucide-react'
import './Learning.css'

export default function Learning() {
  const navigate = useNavigate()
  const { xp, completedLessons } = useProgress()
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadLessons() {
      try {
        const data = await getKnowledgeData('lessons.json')
        setLessons(data || [])
      } catch (error) {
        console.error('Failed to load lessons:', error)
      } finally {
        setLoading(false)
      }
    }
    loadLessons()
  }, [])

  if (loading) {
    return (
      <div className="learning-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка разделов обучения...
      </div>
    )
  }

  const totalLessons = lessons.length
  const completedCount = completedLessons.length
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0

  // The first uncompleted lesson is current. The rest are either completed or locked.
  // First 5 are unlocked by default. Since there are exactly 5, they are all unlocked by default.
  // But if there are more, we should lock them unless previous is completed.
  const processedLessons = lessons.map((lesson, idx) => {
    const completed = completedLessons.includes(lesson.id)
    const isFirstUncompleted = !completed && lessons.slice(0, idx).every(l => completedLessons.includes(l.id))
    const current = isFirstUncompleted || (completedLessons.length === totalLessons && idx === totalLessons - 1)
    
    // First 5 are always unlocked. Index >= 5 is locked if the previous lesson is not completed.
    const locked = idx >= 5 && !completed && (idx > 0 && !completedLessons.includes(lessons[idx - 1].id))

    return {
      ...lesson,
      completed,
      current,
      locked
    }
  })

  const handleLessonClick = (lesson) => {
    if (lesson.locked) return
    navigate(`/lesson/${lesson.id}`)
  }

  // We group lessons into a static single module representing the complete course
  const modules = [
    {
      id: 1,
      name: 'Основание и наследие Улуг Улуса',
      lessons: processedLessons
    }
  ]

  return (
    <div className="learning">
      <header className="learning-header">
        <div className="learning-header-text">
          <h1 className="learning-title animate-fade-in-up">Обучение</h1>
          <p className="learning-subtitle animate-fade-in-up stagger-1">
            Пройдите путь от основания до наследия Золотой Орды
          </p>
        </div>
        <div className="learning-stats animate-fade-in-up stagger-2">
          <div className="learning-stat">
            <span className="learning-stat-value">{completedCount}</span>
            <span className="learning-stat-label">пройдено</span>
          </div>
          <div className="learning-stat-divider" />
          <div className="learning-stat">
            <span className="learning-stat-value">{xp.toLocaleString()}</span>
            <span className="learning-stat-label">XP</span>
          </div>
          <div className="learning-stat-divider" />
          <div className="learning-stat">
            <span className="learning-stat-value">{progressPercent}%</span>
            <span className="learning-stat-label">прогресс</span>
          </div>
        </div>
      </header>

      {/* Module Tabs (Static module since lessons.json is flat) */}
      <div className="learning-modules animate-fade-in-up stagger-2">
        <button className="learning-module-tab learning-module-tab--active">
          <span className="learning-module-tab-num">01</span>
          <span className="learning-module-tab-label">История Золотой Орды</span>
        </button>
      </div>

      {/* Roadmap */}
      <div className="learning-roadmap animate-fade-in-up stagger-3">
        <div className="learning-roadmap-line" />
        {modules[0].lessons.map((lesson, idx) => (
          <div
            key={lesson.id}
            className={`learning-lesson ${lesson.completed ? 'learning-lesson--done' : ''} ${lesson.current ? 'learning-lesson--current' : ''} ${lesson.locked ? 'learning-lesson--locked' : ''}`}
            style={{ animationDelay: `${idx * 80}ms` }}
            onClick={() => handleLessonClick(lesson)}
          >
            <div className="learning-lesson-node">
              <div className="learning-lesson-circle">
                {lesson.completed ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : lesson.locked ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                ) : (
                  <span className="learning-lesson-num">{idx + 1}</span>
                )}
              </div>
              {lesson.current && <div className="learning-lesson-pulse" />}
            </div>

            <div className="learning-lesson-card glass-card">
              <div className="learning-lesson-card-content">
                <h3 className="learning-lesson-title">{lesson.title}</h3>
                <p className="learning-lesson-desc" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px', marginBottom: '8px' }}>
                  {lesson.description}
                </p>
                <div className="learning-lesson-meta">
                  <span className="learning-lesson-xp">+{lesson.xp} XP</span>
                  <span className="learning-lesson-duration" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginLeft: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} strokeWidth={1.5} /> {lesson.duration}
                  </span>
                  <span className="learning-lesson-difficulty" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginLeft: '12px', textTransform: 'capitalize', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <BarChart size={12} strokeWidth={1.5} /> {lesson.difficulty}
                  </span>
                  
                  {lesson.completed && <span className="learning-lesson-status" style={{ marginLeft: 'auto' }}>Завершено</span>}
                  {lesson.current && <span className="learning-lesson-status learning-lesson-status--current" style={{ marginLeft: 'auto' }}>В процессе</span>}
                  {lesson.locked && <span className="learning-lesson-status learning-lesson-status--locked" style={{ marginLeft: 'auto' }}>Заблокировано</span>}
                </div>
              </div>
              {lesson.current && (
                <button className="learning-lesson-start accent-button" onClick={(e) => { e.stopPropagation(); handleLessonClick(lesson); }}>
                  Продолжить
                </button>
              )}
              {lesson.completed && (
                <div className="learning-lesson-check">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
