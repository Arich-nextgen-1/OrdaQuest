import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getKnowledgeData } from '../utils/db'
import { useProgress } from '../store/useProgress'
import './QuizPage.css'

export default function QuizPage() {
  const { id } = useParams()
  const lessonId = parseInt(id)
  const navigate = useNavigate()
  
  const {
    addXP,
    completeLesson,
    completeQuiz,
    isLessonCompleted,
    checkAchievements
  } = useProgress()

  const [lesson, setLesson] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Quiz state
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [quizFinished, setQuizFinished] = useState(false)
  const [newAchievements, setNewAchievements] = useState([])

  useEffect(() => {
    async function loadQuizData() {
      try {
        const lessonsData = await getKnowledgeData('lessons.json')
        const quizzesData = await getKnowledgeData('quizzes.json')
        
        const foundLesson = lessonsData.find(l => l.id === lessonId)
        const foundQuiz = quizzesData.find(q => q.lessonId === lessonId)
        
        setLesson(foundLesson || null)
        setQuestions(foundQuiz?.questions || [])
      } catch (error) {
        console.error('Failed to load quiz:', error)
      } finally {
        setLoading(false)
      }
    }
    loadQuizData()
  }, [lessonId])

  if (loading) {
    return (
      <div className="quiz-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка вопросов квиза...
      </div>
    )
  }

  if (!lesson || questions.length === 0) {
    return (
      <div className="quiz-error" style={{ padding: '40px' }}>
        <h2>Вопросы квиза для этого урока не найдены</h2>
        <Link to="/learning" className="accent-button" style={{ marginTop: '16px', display: 'inline-block' }}>
          Вернуться к обучению
        </Link>
      </div>
    )
  }

  const currentQuestion = questions[currentIdx]

  const handleOptionClick = (optIndex) => {
    if (isAnswered) return
    setSelectedOpt(optIndex)
    setIsAnswered(true)
    
    if (optIndex === currentQuestion.answer) {
      setScore(s => s + 1)
    }
  }

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(currentIdx + 1)
      setSelectedOpt(null)
      setIsAnswered(false)
    } else {
      finishQuiz()
    }
  }

  const finishQuiz = () => {
    setQuizFinished(true)
    
    // Check if lesson was already completed to avoid double XP award
    const wasCompleted = isLessonCompleted(lessonId)
    let xpEarned = 0
    let finalXp = 0
    
    if (!wasCompleted) {
      xpEarned = lesson.xp
      finalXp = addXP(xpEarned)
      completeLesson(lessonId)
    }
    
    // Record quiz completion and score details
    completeQuiz(lessonId, score, questions.length)
    
    // Check for achievements
    const newlyUnlocked = checkAchievements(finalXp)
    setNewAchievements(newlyUnlocked)
  }

  if (quizFinished) {
    const wasCompleted = isLessonCompleted(lessonId)
    const xpAwarded = !wasCompleted ? lesson.xp : 0

    return (
      <div className="quiz-result-page animate-fade-in">
        <div className="quiz-result-card glass-card text-center">
          <div className="quiz-result-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          
          <h2 className="quiz-result-title">Тест завершен!</h2>
          <p className="quiz-result-score-label">Ваш результат:</p>
          <div className="quiz-result-score">
            <span className="text-accent">{score}</span> / {questions.length}
          </div>
          
          {xpAwarded > 0 ? (
            <div className="quiz-xp-badge animate-pulse">
              Получено +{xpAwarded} XP
            </div>
          ) : (
            <p className="text-secondary" style={{ fontSize: '0.9rem', margin: '12px 0' }}>
              Вы уже проходили этот квиз (опыт начислен ранее).
            </p>
          )}

          {newAchievements.length > 0 && (
            <div className="quiz-achievements-unlocked">
              <h4 className="achievements-title text-accent">Разблокированы новые достижения!</h4>
              <div className="achievements-mini-list">
                {newAchievements.map(achId => (
                  <span key={achId} className="achievement-mini-tag">
                    {achId === 'first_step' ? 'Первый шаг' :
                     achId === 'nomad' ? 'Молодой кочевник' :
                     achId === 'quiz_master' ? 'Мастер вопросов' :
                     achId === 'historian' ? 'Историк Орды' :
                     achId === 'grand_master' ? 'Гроссмейстер' : 'Достижение'}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="quiz-result-actions">
            <button className="accent-button" onClick={() => navigate('/learning')}>
              Продолжить обучение
            </button>
            <button className="ghost-button" onClick={() => navigate('/dashboard')}>
              На главную
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="quiz-page animate-fade-in">
      <div className="quiz-header">
        <span className="quiz-progress-label">
          Вопрос {currentIdx + 1} из {questions.length}
        </span>
        <div className="quiz-progress-track">
          <div
            className="quiz-progress-fill"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="quiz-question-card glass-card">
        <h2 className="quiz-question-text">{currentQuestion.question}</h2>
        
        <div className="quiz-options-list">
          {currentQuestion.options.map((option, idx) => {
            let optClass = '';
            if (isAnswered) {
              if (idx === currentQuestion.answer) {
                optClass = 'quiz-opt--correct';
              } else if (idx === selectedOpt) {
                optClass = 'quiz-opt--incorrect';
              } else {
                optClass = 'quiz-opt--disabled';
              }
            } else {
              optClass = 'quiz-opt--interactive';
            }

            return (
              <button
                key={idx}
                className={`quiz-option ${optClass}`}
                onClick={() => handleOptionClick(idx)}
                disabled={isAnswered}
              >
                <span className="quiz-option-index">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="quiz-option-label">{option}</span>
              </button>
            )
          })}
        </div>

        {isAnswered && (
          <div className="quiz-explanation-block animate-fade-in">
            <h4 className="explanation-title text-accent">Историческая справка:</h4>
            <p className="explanation-text">{currentQuestion.explanation}</p>
            
            <button className="accent-button quiz-next-btn" onClick={handleNext}>
              {currentIdx + 1 === questions.length ? 'Завершить тест' : 'Следующий вопрос'}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
