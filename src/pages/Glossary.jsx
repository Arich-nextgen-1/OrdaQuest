import { useState, useMemo, useEffect } from 'react'
import { getKnowledgeData } from '../utils/db'
import { useProgress } from '../store/useProgress'
import { BookOpen, Search as SearchIcon } from 'lucide-react'
import './Glossary.css'

export default function Glossary() {
  const { recordGlossaryRead, checkAchievements } = useProgress()
  const [glossary, setGlossary] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadGlossary() {
      try {
        const rawGlossary = await getKnowledgeData('glossary.json')
        if (Array.isArray(rawGlossary)) {
          // Dynamic calculation of the letter property
          const processed = rawGlossary.map(item => ({
            ...item,
            letter: item.term.charAt(0).toUpperCase()
          }))
          setGlossary(processed)
          
          // Log glossary view event to trigger progress achievements
          recordGlossaryRead()
          checkAchievements()
        }
      } catch (error) {
        console.error('Failed to load glossary:', error)
      } finally {
        setLoading(false)
      }
    }
    loadGlossary()
  }, [])

  // Unique alphabet letters present in dictionary
  const alphabet = useMemo(() => {
    const letters = glossary.map(item => item.letter)
    return [...new Set(letters)].sort()
  }, [glossary])

  // Filter glossary based on search query
  const filteredGlossary = useMemo(() => {
    if (!searchQuery.trim()) return glossary
    const query = searchQuery.toLowerCase()
    return glossary.filter(item =>
      item.term.toLowerCase().includes(query) ||
      item.definition.toLowerCase().includes(query)
    )
  }, [searchQuery, glossary])

  // Group by letter
  const groupedGlossary = useMemo(() => {
    const groups = {}
    filteredGlossary.forEach(item => {
      if (!groups[item.letter]) {
        groups[item.letter] = []
      }
      groups[item.letter].push(item)
    })
    return groups
  }, [filteredGlossary])

  // Smooth scroll to a specific letter group anchor
  const scrollToLetter = (letter) => {
    const element = document.getElementById(`letter-${letter}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  if (loading) {
    return (
      <div className="glossary-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка терминов словаря...
      </div>
    )
  }

  return (
    <div className="glossary-page animate-fade-in">
      <header className="glossary-header">
        <h1 className="glossary-title animate-fade-in-up font-display">Исторический словарь</h1>
        <p className="glossary-subtitle animate-fade-in-up stagger-1">
          Толкование ключевых терминов, званий, понятий и названий эпохи Золотой Орды
        </p>

        {/* Search dictionary bar */}
        <div className="glossary-search-container animate-fade-in-up stagger-2">
          <span className="glossary-search-icon">
            <SearchIcon size={20} strokeWidth={1.5} />
          </span>
          <input
            type="text"
            className="glossary-search-input"
            placeholder="Поиск терминов или определений..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="glossary-clear-btn" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>
      </header>

      {/* Alphabet Index */}
      {!searchQuery && (
        <div className="glossary-alphabet-bar animate-fade-in-up stagger-2">
          {alphabet.map((letter) => (
            <button
              key={letter}
              className="glossary-alphabet-letter"
              onClick={() => scrollToLetter(letter)}
            >
              {letter}
            </button>
          ))}
        </div>
      )}

      {/* Dictionary definition list */}
      <div className="glossary-list animate-fade-in-up stagger-3">
        {Object.keys(groupedGlossary).length > 0 ? (
          Object.keys(groupedGlossary).sort().map((letter) => (
            <section key={letter} id={`letter-${letter}`} className="glossary-group">
              <h2 className="glossary-group-letter font-display">{letter}</h2>
              <div className="glossary-terms-grid">
                {groupedGlossary[letter].map((item) => (
                  <div key={item.term} className="glossary-card glass-card">
                    <h3 className="glossary-term font-display">{item.term}</h3>
                    <p className="glossary-definition">{item.definition}</p>
                  </div>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="glossary-empty-state" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <span className="glossary-empty-icon text-accent">
              <BookOpen size={48} strokeWidth={1.5} />
            </span>
            <h3>Ничего не найдено</h3>
            <p>Попробуйте ввести другой запрос</p>
          </div>
        )}
      </div>
    </div>
  )
}
