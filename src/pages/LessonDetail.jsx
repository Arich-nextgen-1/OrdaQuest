import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getKnowledgeData } from '../utils/db'
import { useProgress } from '../store/useProgress'
import { Clock, BarChart } from 'lucide-react'
import './LessonDetail.css'

export default function LessonDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { completeLesson, checkAchievements } = useProgress()
  const [lesson, setLesson] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadLessonData() {
      try {
        const lessonsData = await getKnowledgeData('lessons.json')
        const timelineData = await getKnowledgeData('timeline.json')
        
        const foundLesson = lessonsData.find(l => l.id === parseInt(id))
        setLesson(foundLesson || null)
        setTimeline(timelineData || [])
      } catch (error) {
        console.error('Failed to load lesson:', error)
      } finally {
        setLoading(false)
      }
    }
    loadLessonData()
  }, [id])

  if (loading) {
    return (
      <div className="lesson-detail-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка материалов урока...
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="lesson-detail-error" style={{ padding: '40px' }}>
        <h2>Урок не найден</h2>
        <Link to="/learning" className="accent-button" style={{ marginTop: '16px', display: 'inline-block' }}>
          Вернуться к обучению
        </Link>
      </div>
    )
  }

  // Resolve timeline references
  const resolvedTimeline = (lesson.timelineRefs || [])
    .map(year => {
      const match = timeline.find(t => t.year === year)
      return match ? { year, event: match.event } : { year, event: 'Историческое событие' }
    })
    .sort((a, b) => a.year - b.year)

  const handleStartQuiz = () => {
    navigate(`/quiz/${lesson.id}`)
  }

  return (
    <div className="lesson-detail animate-fade-in">
      <div className="lesson-detail-header">
        <Link to="/learning" className="lesson-back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 19" />
          </svg>
          Назад к обучению
        </Link>
        <div className="lesson-meta-top">
          <span className="lesson-badge-xp">+{lesson.xp} XP</span>
          <span className="lesson-meta-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={14} strokeWidth={1.5} /> {lesson.duration}
          </span>
          <span className="lesson-meta-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <BarChart size={14} strokeWidth={1.5} /> {lesson.difficulty}
          </span>
        </div>
      </div>

      <div className="lesson-detail-layout">
        <div className="lesson-main-content">
          <h1 className="lesson-title-display">{lesson.title}</h1>
          <p className="lesson-description-display">{lesson.description}</p>
          
          <div className="lesson-content-body">
            {lesson.content.split('\n\n').map((paragraph, index) => (
              <p key={index} className="lesson-paragraph">{paragraph}</p>
            ))}
          </div>

          {/* Key Takeaways / Выводы */}
          <div className="lesson-takeaways-section glass-card">
            <h3 className="section-small-title text-accent">Ключевые выводы</h3>
            <ul className="takeaways-list">
              <li>Понимание предыстории и причин возникновения исторических процессов.</li>
              <li>Влияние на становление государственности в регионе Дешт-и-Кипчак.</li>
              <li>Взаимосвязь между кочевой культурой и оседлой цивилизацией Золотой Орды.</li>
            </ul>
          </div>
        </div>

        <div className="lesson-sidebar-content">
          {/* Historical Facts */}
          {lesson.facts && lesson.facts.length > 0 && (
            <div className="lesson-facts-panel glass-card">
              <h3 className="panel-title text-accent">Интересные факты</h3>
              <div className="panel-facts-list">
                {lesson.facts.map((fact, index) => (
                  <div key={index} className="panel-fact-item">
                    <span className="fact-item-bullet">✦</span>
                    <p className="fact-item-text">{fact}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline Refs */}
          {resolvedTimeline.length > 0 && (
            <div className="lesson-timeline-panel glass-card">
              <h3 className="panel-title text-accent">Хронология</h3>
              <div className="panel-timeline-list">
                {resolvedTimeline.map((item, index) => (
                  <div key={index} className="panel-timeline-item">
                    <div className="timeline-item-year">{item.year} г.</div>
                    <div className="timeline-item-event">{item.event}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quiz CTA */}
          <div className="lesson-quiz-cta-panel glass-card">
            <h4 className="cta-panel-title">Закрепите знания</h4>
            <p className="cta-panel-desc">
              Пройдите квиз по материалам этого урока, чтобы получить {lesson.xp} XP и разблокировать достижения.
            </p>
            <button className="accent-button w-full" onClick={handleStartQuiz}>
              Начать квиз
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
