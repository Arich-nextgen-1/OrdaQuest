import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProgress } from '../store/useProgress'
import { getKnowledgeData } from '../utils/db'
import {
  Clock,
  Lightbulb,
  Award,
  MapPin,
  Compass,
  Flame,
  BookOpen,
  MessageSquare,
  Zap,
  Bookmark,
  Crown,
  Trophy,
  HelpCircle,
  Home,
  RotateCcw,
  AlertTriangle
} from 'lucide-react'
import './Profile.css'

const ACHIEVEMENT_ICONS = {
  first_step: Compass,
  nomad: Flame,
  quiz_master: Award,
  historian: BookOpen,
  map_explorer: MapPin,
  ai_friend: MessageSquare,
  streak_3: Zap,
  speed_learner: Clock,
  glossary_reader: Bookmark,
  khans_scholar: Crown,
  grand_master: Trophy,
  curious_mind: Lightbulb
}

export default function Profile({ userName }) {
  const navigate = useNavigate()
  const {
    xp,
    level,
    rank,
    xpProgress,
    xpNeeded,
    xpForNextLevel,
    username,
    completedLessons,
    completedQuizzes,
    streak,
    mapVisited,
    factsRead,
    accuracy,
    totalCorrect,
    totalAnswered,
    achievements: unlockedAchievements,
    resetProgress
  } = useProgress()

  const finalUserName = username || userName || 'Путешественник'
  const avatarLetter = finalUserName.charAt(0).toUpperCase()
  
  const xpPercent = Math.min(Math.round((xpProgress / xpNeeded) * 100), 100)
  
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  useEffect(() => {
    async function loadAchievements() {
      try {
        const data = await getKnowledgeData('achievements.json')
        setAchievements(data || [])
      } catch (error) {
        console.error('Failed to load achievements:', error)
      } finally {
        setLoading(false)
      }
    }
    loadAchievements()
  }, [])

  const handleGoHome = () => {
    navigate('/')
  }

  const handleResetConfirm = () => {
    resetProgress()
    setShowResetConfirm(false)
    navigate('/')
  }

  if (loading) {
    return (
      <div className="profile-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка профиля...
      </div>
    )
  }

  return (
    <div className="profile-page animate-fade-in">
      {/* Reset Confirm Modal */}
      {showResetConfirm && (
        <div className="profile-reset-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="profile-reset-modal glass-card" onClick={e => e.stopPropagation()}>
            <div className="profile-reset-icon">
              <AlertTriangle size={32} strokeWidth={1.5} />
            </div>
            <h3 className="profile-reset-title font-display">Сбросить прогресс?</h3>
            <p className="profile-reset-desc">
              Все достижения, XP, пройденные уроки и квизы будут удалены. Это действие необратимо.
            </p>
            <div className="profile-reset-actions">
              <button
                className="profile-reset-cancel"
                onClick={() => setShowResetConfirm(false)}
              >
                Отмена
              </button>
              <button
                className="profile-reset-confirm"
                onClick={handleResetConfirm}
              >
                <RotateCcw size={15} strokeWidth={2} />
                Да, сбросить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Profile Cover */}
      <header className="profile-header">
        <div className="profile-identity">
          <div className="profile-avatar-container">
            <div className="profile-avatar">
              <span>{avatarLetter}</span>
            </div>
            <div className="profile-level-badge">Уровень {level}</div>
          </div>
          <div className="profile-meta">
            <h1 className="profile-name font-display">{finalUserName}</h1>
            <p className="profile-joined">{rank}</p>
          </div>
        </div>

        {/* XP Track indicator */}
        <div className="profile-xp-card glass-card">
          <div className="profile-xp-info">
            <span className="profile-xp-label">Очки опыта</span>
            <span className="profile-xp-values">{xp} / {xpForNextLevel} XP</span>
          </div>
          <div className="profile-xp-progress-bar">
            <div className="profile-xp-progress-fill" style={{ width: `${xpPercent}%` }} />
          </div>
          <span className="profile-xp-remaining">
            Осталось {xpForNextLevel - xp} XP до {level + 1} уровня
          </span>
        </div>
      </header>

      {/* Action buttons */}
      <div className="profile-actions animate-fade-in-up">
        <button className="profile-action-btn profile-action-home" onClick={handleGoHome}>
          <Home size={16} strokeWidth={2} />
          Главное меню
        </button>
        <button className="profile-action-btn profile-action-reset" onClick={() => setShowResetConfirm(true)}>
          <RotateCcw size={16} strokeWidth={2} />
          Сбросить прогресс
        </button>
      </div>

      {/* Grid statistics list */}
      <section className="profile-stats animate-fade-in-up stagger-1">
        <h2 className="profile-section-title font-display">Статистика обучения</h2>
        <div className="profile-stats-grid">
          <div className="profile-stat-item glass-card">
            <span className="profile-stat-icon text-accent">
              <Clock size={20} strokeWidth={1.5} />
            </span>
            <div className="profile-stat-info">
              <span className="profile-stat-value">{completedLessons.length}</span>
              <span className="profile-stat-label">Пройдено уроков</span>
            </div>
          </div>
          <div className="profile-stat-item glass-card">
            <span className="profile-stat-icon text-accent">
              <Lightbulb size={20} strokeWidth={1.5} />
            </span>
            <div className="profile-stat-info">
              <span className="profile-stat-value">{factsRead}</span>
              <span className="profile-stat-label">Прочитано фактов</span>
            </div>
          </div>
          <div className="profile-stat-item glass-card">
            <span className="profile-stat-icon text-accent">
              <Award size={20} strokeWidth={1.5} />
            </span>
            <div className="profile-stat-info">
              <span className="profile-stat-value">{completedQuizzes.length}</span>
              <span className="profile-stat-label">Квизов выполнено</span>
            </div>
          </div>
          <div className="profile-stat-item glass-card">
            <span className="profile-stat-icon text-accent">
              <MapPin size={20} strokeWidth={1.5} />
            </span>
            <div className="profile-stat-info">
              <span className="profile-stat-value">{mapVisited.length}</span>
              <span className="profile-stat-label">Посещено мест на карте</span>
            </div>
          </div>
        </div>

        {/* Accuracy and Streak */}
        <div className="profile-stats-grid" style={{ marginTop: '20px' }}>
          <div className="profile-stat-item glass-card">
            <span className="profile-stat-icon text-accent">
              <Flame size={20} strokeWidth={1.5} />
            </span>
            <div className="profile-stat-info">
              <span className="profile-stat-value">{streak}</span>
              <span className="profile-stat-label">Дней подряд в обучении</span>
            </div>
          </div>
          <div className="profile-stat-item glass-card">
            <span className="profile-stat-icon text-accent">
              <Trophy size={20} strokeWidth={1.5} />
            </span>
            <div className="profile-stat-info">
              <span className="profile-stat-value">{accuracy}%</span>
              <span className="profile-stat-label">Точность ответов ({totalCorrect}/{totalAnswered})</span>
            </div>
          </div>
        </div>
      </section>

      {/* Achievements gallery */}
      <section className="profile-achievements animate-fade-in-up stagger-2">
        <h2 className="profile-section-title font-display">Достижения и Награды</h2>
        <div className="profile-achievements-grid">
          {achievements.map((ach) => {
            const isEarned = unlockedAchievements.includes(ach.id)
            const IconComponent = ACHIEVEMENT_ICONS[ach.id] || HelpCircle

            return (
              <div
                key={ach.id}
                className={`profile-achievement-card glass-card ${isEarned ? 'earned' : 'locked'}`}
              >
                <span className="achievement-icon">
                  <IconComponent size={24} strokeWidth={1.5} />
                </span>
                <div className="achievement-info">
                  <h3 className="achievement-title">{ach.name}</h3>
                  <p className="achievement-description">{ach.description}</p>
                </div>
                <span className="achievement-status-tag">
                  {isEarned ? 'Разблокировано' : 'Заблокировано'}
                </span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
