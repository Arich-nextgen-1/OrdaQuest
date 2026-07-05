import { useState, useEffect } from 'react'
import { getKnowledgeData } from '../utils/db'
import { useProgress } from '../store/useProgress'
import { Shuffle } from 'lucide-react'
import './Facts.css'

export default function Facts() {
  const { recordFactRead, checkAchievements } = useProgress()
  const [selectedCategory, setSelectedCategory] = useState('Все')
  const [randomFact, setRandomFact] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [facts, setFacts] = useState([])
  const [loading, setLoading] = useState(true)

  const categories = ['Все', 'Города', 'Культура', 'Управление', 'Торговля', 'Экономика', 'История']

  useEffect(() => {
    async function loadFacts() {
      try {
        const rawFacts = await getKnowledgeData('facts.json')
        if (Array.isArray(rawFacts)) {
          // Dynamically map flat string array to structured objects
          const structuredFacts = rawFacts.map((factStr, index) => {
            // Determine category by keywords
            const lowerStr = factStr.toLowerCase()
            let category = 'История'
            
            if (lowerStr.includes('город') || lowerStr.includes('столиц') || lowerStr.includes('сарай') || lowerStr.includes('отрар') || lowerStr.includes('каф')) {
              category = 'Города'
            } else if (lowerStr.includes('язык') || lowerStr.includes('ислам') || lowerStr.includes('религ') || lowerStr.includes('христиан') || lowerStr.includes('быт') || lowerStr.includes('юрт') || lowerStr.includes('кипчак')) {
              category = 'Культура'
            } else if (lowerStr.includes('хан') || lowerStr.includes('яса') || lowerStr.includes('курултай') || lowerStr.includes('ярлык') || lowerStr.includes('баскак') || lowerStr.includes('беклярбек')) {
              category = 'Управление'
            } else if (lowerStr.includes('торгов') || lowerStr.includes('купец') || lowerStr.includes('шёлковый') || lowerStr.includes('караван') || lowerStr.includes('рынок') || lowerStr.includes('генуэз')) {
              category = 'Торговля'
            } else if (lowerStr.includes('монет') || lowerStr.includes('дирхем') || lowerStr.includes('таньга') || lowerStr.includes('деньга') || lowerStr.includes('пошлин') || lowerStr.includes('ясак') || lowerStr.includes('налог')) {
              category = 'Экономика'
            }

            // Determine size visually (alternate to look clean in masonry)
            const sizes = ['small', 'medium', 'large']
            const size = sizes[index % 3]

            // Extract title and description if separated by " — " or " - "
            let title = 'Интересный факт'
            let text = factStr

            const splitChars = [' — ', ' —', ' — ', ' – ', ' - ']
            for (const char of splitChars) {
              if (factStr.includes(char)) {
                const parts = factStr.split(char)
                title = parts[0].trim()
                text = parts.slice(1).join(char).trim()
                // Capitalize text first letter
                text = text.charAt(0).toUpperCase() + text.slice(1)
                break
              }
            }

            return {
              id: index + 1,
              category,
              size,
              title,
              text
            }
          })
          setFacts(structuredFacts)
        }
      } catch (error) {
        console.error('Failed to load facts:', error)
      } finally {
        setLoading(false)
      }
    }
    loadFacts()
  }, [])

  if (loading) {
    return (
      <div className="facts-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка исторических фактов...
      </div>
    )
  }

  const filteredFacts = selectedCategory === 'Все'
    ? facts
    : facts.filter(fact => fact.category === selectedCategory)

  // Get a random fact
  const handleRandomFact = () => {
    if (facts.length === 0) return
    const randomIndex = Math.floor(Math.random() * facts.length)
    setRandomFact(facts[randomIndex])
    setShowModal(true)

    // Log progress interaction to trigger Curious Mind achievement
    const readsCount = recordFactRead()
    checkAchievements()
  }

  return (
    <div className="facts-page animate-fade-in">
      <header className="facts-header">
        <div className="facts-header-left">
          <h1 className="facts-title animate-fade-in-up font-display">Факты об Орде</h1>
          <p className="facts-subtitle animate-fade-in-up stagger-1">
            Короткие и удивительные исторические факты о жизни, быте и устройстве государства
          </p>
        </div>
        <button
          className="accent-button animate-fade-in-up stagger-2"
          onClick={handleRandomFact}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <Shuffle size={16} strokeWidth={2} />
          Случайный факт
        </button>
      </header>

      {/* Categories */}
      <div className="facts-categories animate-fade-in-up stagger-2">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`facts-category-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Masonry Layout grid */}
      <div className="facts-masonry animate-fade-in-up stagger-3">
        {filteredFacts.map((fact) => (
          <div
            key={fact.id}
            className={`fact-card glass-card fact-card--${fact.size}`}
          >
            <div className="fact-card-glow" />
            <div className="fact-card-header">
              <span className="fact-category">{fact.category}</span>
              <span className="fact-id">#{fact.id}</span>
            </div>
            <div className="fact-card-body">
              <h3 className="fact-title font-display">{fact.title}</h3>
              <p className="fact-text">{fact.text}</p>
            </div>
            <div className="fact-card-footer">
              <div className="fact-decoration-line" />
            </div>
          </div>
        ))}
      </div>

      {/* Random Fact Modal Dialog */}
      {showModal && randomFact && (
        <div className="fact-modal-overlay animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="fact-modal-content glass-card animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
            <button className="fact-modal-close" onClick={() => setShowModal(false)}>✕</button>
            <span className="fact-modal-badge">{randomFact.category}</span>
            <h2 className="fact-modal-title font-display">{randomFact.title}</h2>
            <p className="fact-modal-text">{randomFact.text}</p>
            <button className="ghost-button fact-modal-btn-close" onClick={() => setShowModal(false)}>
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
