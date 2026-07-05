/**
 * OrdaQuest Progress Store
 * Central state management via localStorage — no external dependencies.
 * Import useProgress() in any component to read/update user progress.
 */
import { useState, useEffect, useCallback, useRef } from 'react'

const KEYS = {
  XP: 'oq_xp',
  USERNAME: 'oq_username',
  COMPLETED_LESSONS: 'oq_completed_lessons',
  COMPLETED_QUIZZES: 'oq_completed_quizzes',
  QUIZ_SCORES: 'oq_quiz_scores',
  ACHIEVEMENTS: 'oq_achievements',
  STREAK: 'oq_streak',
  LAST_ACTIVE: 'oq_last_active',
  AI_QUESTIONS: 'oq_ai_questions',
  MAP_VISITED: 'oq_map_visited',
  KHANS_VIEWED: 'oq_khans_viewed',
  FACTS_READ: 'oq_facts_read',
  GLOSSARY_READ: 'oq_glossary_read',
}

const RANKS = [
  'Молодой кочевник',
  'Наездник степи',
  'Воин',
  'Командир',
  'Советник',
  'Историк',
  'Мастер-историк',
  'Учёный хана',
]

function getLevel(xp) {
  return Math.floor(xp / 500) + 1
}

function getRank(xp) {
  const level = getLevel(xp)
  return RANKS[Math.min(level - 1, RANKS.length - 1)]
}

function getXpForNextLevel(xp) {
  const level = getLevel(xp)
  return level * 500
}

function load(key, fallback) {
  try {
    const val = localStorage.getItem(key)
    return val !== null ? JSON.parse(val) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

// Singleton event bus so multiple hook instances stay in sync
const listeners = new Set()
function notifyAll() {
  listeners.forEach(fn => fn())
}

export function useProgress() {
  const [tick, setTick] = useState(0)
  const rerender = useCallback(() => setTick(t => t + 1), [])

  useEffect(() => {
    listeners.add(rerender)
    return () => listeners.delete(rerender)
  }, [rerender])

  // ─── Read state from localStorage ───────────────────────────
  const xp = load(KEYS.XP, 0)
  const username = load(KEYS.USERNAME, '')
  const completedLessons = load(KEYS.COMPLETED_LESSONS, [])
  const completedQuizzes = load(KEYS.COMPLETED_QUIZZES, [])
  const quizScores = load(KEYS.QUIZ_SCORES, {})
  const achievements = load(KEYS.ACHIEVEMENTS, [])
  const streak = load(KEYS.STREAK, 0)
  const aiQuestions = load(KEYS.AI_QUESTIONS, 0)
  const mapVisited = load(KEYS.MAP_VISITED, [])
  const khansViewed = load(KEYS.KHANS_VIEWED, [])
  const factsRead = load(KEYS.FACTS_READ, 0)
  const glossaryRead = load(KEYS.GLOSSARY_READ, false)

  const level = getLevel(xp)
  const rank = getRank(xp)
  const xpForNextLevel = getXpForNextLevel(xp)
  const xpProgress = xp - (level - 1) * 500
  const xpNeeded = 500

  // Accuracy: correct answers / total questions answered
  const totalCorrect = Object.values(quizScores).reduce((sum, s) => sum + (s.correct || 0), 0)
  const totalAnswered = Object.values(quizScores).reduce((sum, s) => sum + (s.total || 0), 0)
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0

  // ─── Write actions ───────────────────────────────────────────
  const setUsername = useCallback((name) => {
    save(KEYS.USERNAME, name)
    notifyAll()
  }, [])

  const addXP = useCallback((amount) => {
    const current = load(KEYS.XP, 0)
    const newXp = current + amount
    save(KEYS.XP, newXp)
    notifyAll()
    return newXp
  }, [])

  const completeLesson = useCallback((lessonId) => {
    const current = load(KEYS.COMPLETED_LESSONS, [])
    if (!current.includes(lessonId)) {
      save(KEYS.COMPLETED_LESSONS, [...current, lessonId])
      notifyAll()
    }
  }, [])

  const completeQuiz = useCallback((lessonId, correct, total) => {
    const currentQuizzes = load(KEYS.COMPLETED_QUIZZES, [])
    if (!currentQuizzes.includes(lessonId)) {
      save(KEYS.COMPLETED_QUIZZES, [...currentQuizzes, lessonId])
    }
    const currentScores = load(KEYS.QUIZ_SCORES, {})
    save(KEYS.QUIZ_SCORES, { ...currentScores, [lessonId]: { correct, total } })
    notifyAll()
  }, [])

  const unlockAchievement = useCallback((achievementId) => {
    const current = load(KEYS.ACHIEVEMENTS, [])
    if (!current.includes(achievementId)) {
      save(KEYS.ACHIEVEMENTS, [...current, achievementId])
      notifyAll()
      return true
    }
    return false
  }, [])

  const recordAiQuestion = useCallback(() => {
    const current = load(KEYS.AI_QUESTIONS, 0)
    save(KEYS.AI_QUESTIONS, current + 1)
    notifyAll()
    return current + 1
  }, [])

  const recordMapVisit = useCallback((cityName) => {
    const current = load(KEYS.MAP_VISITED, [])
    if (!current.includes(cityName)) {
      save(KEYS.MAP_VISITED, [...current, cityName])
      notifyAll()
    }
  }, [])

  const recordKhanViewed = useCallback((khanName) => {
    const current = load(KEYS.KHANS_VIEWED, [])
    if (!current.includes(khanName)) {
      save(KEYS.KHANS_VIEWED, [...current, khanName])
      notifyAll()
    }
  }, [])

  const recordFactRead = useCallback(() => {
    const current = load(KEYS.FACTS_READ, 0)
    save(KEYS.FACTS_READ, current + 1)
    notifyAll()
    return current + 1
  }, [])

  const recordGlossaryRead = useCallback(() => {
    save(KEYS.GLOSSARY_READ, true)
    notifyAll()
  }, [])

  const resetProgress = useCallback(() => {
    Object.values(KEYS).forEach(key => localStorage.removeItem(key))
    notifyAll()
  }, [])

  // ─── Achievement checker ─────────────────────────────────────
  const checkAchievements = useCallback((newXp) => {
    const unlocked = []
    const cl = load(KEYS.COMPLETED_LESSONS, [])
    const cq = load(KEYS.COMPLETED_QUIZZES, [])
    const scores = load(KEYS.QUIZ_SCORES, {})
    const ai = load(KEYS.AI_QUESTIONS, 0)
    const mv = load(KEYS.MAP_VISITED, [])
    const kv = load(KEYS.KHANS_VIEWED, [])
    const fr = load(KEYS.FACTS_READ, 0)
    const gr = load(KEYS.GLOSSARY_READ, false)
    const currentAch = load(KEYS.ACHIEVEMENTS, [])

    const maybeUnlock = (id) => {
      if (!currentAch.includes(id)) {
        const current = load(KEYS.ACHIEVEMENTS, [])
        if (!current.includes(id)) {
          save(KEYS.ACHIEVEMENTS, [...current, id])
          unlocked.push(id)
        }
      }
    }

    if (cl.includes(1)) maybeUnlock('first_step')
    if (cl.length >= 3) maybeUnlock('nomad')
    if (cl.length >= 5) maybeUnlock('historian')
    if ((newXp || load(KEYS.XP, 0)) >= 1000) maybeUnlock('grand_master')
    if (ai >= 5) maybeUnlock('ai_friend')
    if (mv.length >= 4) maybeUnlock('map_explorer')
    if (kv.length >= 5) maybeUnlock('khans_scholar')
    if (fr >= 10) maybeUnlock('curious_mind')
    if (gr) maybeUnlock('glossary_reader')

    // Perfect quiz
    const hasPerfect = Object.values(scores).some(s => s.correct === s.total && s.total > 0)
    if (hasPerfect) maybeUnlock('quiz_master')

    if (unlocked.length > 0) notifyAll()
    return unlocked
  }, [])

  // ─── Update streak ─────────────────────────────────────────
  const updateStreak = useCallback(() => {
    const lastActive = load(KEYS.LAST_ACTIVE, null)
    const today = new Date().toDateString()
    if (lastActive === today) return streak

    const yesterday = new Date(Date.now() - 86400000).toDateString()
    const currentStreak = load(KEYS.STREAK, 0)
    const newStreak = lastActive === yesterday ? currentStreak + 1 : 1
    save(KEYS.STREAK, newStreak)
    save(KEYS.LAST_ACTIVE, today)
    notifyAll()

    if (newStreak >= 3) checkAchievements()
    return newStreak
  }, [streak, checkAchievements])

  return {
    // State
    xp, level, rank, xpProgress, xpNeeded, xpForNextLevel,
    username, completedLessons, completedQuizzes, quizScores,
    achievements, streak, aiQuestions, mapVisited, khansViewed,
    factsRead, glossaryRead, accuracy, totalCorrect, totalAnswered,

    // Actions
    setUsername, addXP, completeLesson, completeQuiz,
    unlockAchievement, recordAiQuestion, recordMapVisit,
    recordKhanViewed, recordFactRead, recordGlossaryRead,
    checkAchievements, updateStreak, resetProgress,

    // Helpers
    isLessonCompleted: (id) => completedLessons.includes(id),
    isQuizCompleted: (id) => completedQuizzes.includes(id),
    isAchievementUnlocked: (id) => achievements.includes(id),
  }
}

export { RANKS, getLevel, getRank }
