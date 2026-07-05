import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getKnowledgeData } from '../utils/db'
import {
  BookOpen,
  Crown,
  MapPin,
  Lightbulb,
  Bookmark,
  Calendar,
  User,
  Search as SearchIcon,
  Clock
} from 'lucide-react'
import './Search.css'

export default function Search() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState([
    'Бату хан', 'Сарайшық', 'Курултай', 'Великий Шёлковый путь'
  ])

  // All database collections loaded into memory
  const [datasets, setDatasets] = useState({
    lessons: [],
    khans: [],
    cities: [],
    facts: [],
    glossary: [],
    timeline: [],
    persons: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAllDatasets() {
      try {
        const [lessons, khans, cities, facts, glossary, timeline, persons] = await Promise.all([
          getKnowledgeData('lessons.json'),
          getKnowledgeData('khans.json'),
          getKnowledgeData('cities.json'),
          getKnowledgeData('facts.json'),
          getKnowledgeData('glossary.json'),
          getKnowledgeData('timeline.json'),
          getKnowledgeData('persons.json')
        ])

        setDatasets({
          lessons: lessons || [],
          khans: khans || [],
          cities: cities || [],
          facts: facts || [],
          glossary: glossary || [],
          timeline: timeline || [],
          persons: persons || []
        })
      } catch (error) {
        console.error('Failed to load search datasets:', error)
      } finally {
        setLoading(false)
      }
    }
    loadAllDatasets()
  }, [])

  const handleClearRecent = () => {
    setRecentSearches([])
  }

  // Perform search over all collections dynamically
  const filteredResults = useMemo(() => {
    if (!query.trim() || loading) return []
    const q = query.toLowerCase()
    const results = []

    // 1. Lessons
    datasets.lessons.forEach(l => {
      if (l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q) || l.content.toLowerCase().includes(q)) {
        results.push({
          title: l.title,
          subtitle: l.description,
          type: 'lesson',
          route: `/lesson/${l.id}`,
          IconComponent: BookOpen
        })
      }
    })

    // 2. Khans
    datasets.khans.forEach(k => {
      if (k.name.toLowerCase().includes(q) || k.title.toLowerCase().includes(q) || k.biography.toLowerCase().includes(q)) {
        results.push({
          title: k.name,
          subtitle: k.title,
          type: 'khan',
          route: `/khans`,
          IconComponent: Crown
        })
      }
    })

    // 3. Cities
    datasets.cities.forEach(c => {
      if (c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.historicalFact.toLowerCase().includes(q)) {
        results.push({
          title: c.name,
          subtitle: c.description,
          type: 'city',
          route: `/map`,
          IconComponent: MapPin
        })
      }
    })

    // 4. Facts
    datasets.facts.forEach((factText, index) => {
      if (factText.toLowerCase().includes(q)) {
        results.push({
          title: `Исторический факт #${index + 1}`,
          subtitle: factText,
          type: 'fact',
          route: `/facts`,
          IconComponent: Lightbulb
        })
      }
    })

    // 5. Glossary
    datasets.glossary.forEach(g => {
      if (g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)) {
        results.push({
          title: g.term,
          subtitle: g.definition,
          type: 'glossary',
          route: `/glossary`,
          IconComponent: Bookmark
        })
      }
    })

    // 6. Timeline
    datasets.timeline.forEach(t => {
      if (t.event.toLowerCase().includes(q) || String(t.year).includes(q)) {
        results.push({
          title: `Событие ${t.year} года`,
          subtitle: t.event,
          type: 'timeline',
          route: `/dashboard`,
          IconComponent: Calendar
        })
      }
    })

    // 7. Persons
    datasets.persons.forEach(p => {
      // Avoid duplicate matches for khans if names match, otherwise add
      const isDuplicate = results.some(r => r.type === 'khan' && r.title === p.name)
      if (!isDuplicate && (p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))) {
        results.push({
          title: p.name,
          subtitle: p.role,
          type: 'person',
          route: `/khans`, // link to khan gallery or general details
          IconComponent: User
        })
      }
    })

    return results
  }, [query, datasets, loading])

  // Group filtered results
  const groupedResults = useMemo(() => {
    const groups = {}
    filteredResults.forEach(item => {
      const typeLabel = item.type === 'lesson' ? 'Уроки'
                      : item.type === 'khan' ? 'Ханы'
                      : item.type === 'fact' ? 'Интересные Факты'
                      : item.type === 'glossary' ? 'Словарь'
                      : item.type === 'timeline' ? 'Хронология'
                      : item.type === 'person' ? 'Исторические личности'
                      : 'Карты & Города'
      if (!groups[typeLabel]) {
        groups[typeLabel] = []
      }
      groups[typeLabel].push(item)
    })
    return groups
  }, [filteredResults])

  const handleItemClick = (route, searchQueryTerm) => {
    // Add query to recent searches
    if (searchQueryTerm && !recentSearches.includes(searchQueryTerm)) {
      setRecentSearches(prev => [searchQueryTerm, ...prev.slice(0, 4)])
    }
    navigate(route)
  }

  if (loading) {
    return (
      <div className="search-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Индексация базы знаний...
      </div>
    )
  }

  return (
    <div className="search-page animate-fade-in">
      <div className="search-panel glass-card animate-fade-in-scale">
        {/* Raycast-style Header Search Bar */}
        <div className="search-input-section">
          <span className="search-bar-icon" style={{ display: 'inline-flex' }}>
            <SearchIcon size={22} strokeWidth={1.5} />
          </span>
          <input
            type="text"
            className="search-bar-input"
            placeholder="Поиск по всей платформе... (например: Бату хан)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <div className="search-kbd-indicator">ESC</div>
        </div>

        {/* Search Results Display Area */}
        <div className="search-results-section">
          {query.trim() === '' ? (
            /* Raycast Empty State / Recent Search */
            <div className="search-landing-view">
              <div className="search-recent">
                <div className="search-recent-header">
                  <span>Недавние запросы</span>
                  {recentSearches.length > 0 && (
                    <button className="search-clear-recent" onClick={handleClearRecent}>Очистить историю</button>
                  )}
                </div>
                {recentSearches.length > 0 ? (
                  <div className="search-recent-list">
                    {recentSearches.map((item, idx) => (
                      <button key={idx} className="search-recent-item" onClick={() => setQuery(item)}>
                        <Clock size={12} strokeWidth={2} />
                        {item}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="search-recent-empty">История пуста</p>
                )}
              </div>

              <div className="search-tips">
                <h4>Команды навигации</h4>
                <div className="search-tip-row">
                  <span>Переместить выбор</span>
                  <div className="search-kbd-group">
                    <kbd>↑</kbd> <kbd>↓</kbd>
                  </div>
                </div>
                <div className="search-tip-row">
                  <span>Открыть раздел</span>
                  <kbd>Enter ↵</kbd>
                </div>
                <div className="search-tip-row">
                  <span>Быстрые действия</span>
                  <kbd>⌘ K</kbd>
                </div>
              </div>
            </div>
          ) : filteredResults.length > 0 ? (
            /* Grouped Results list */
            <div className="search-results-list">
              {Object.keys(groupedResults).map((groupTitle) => (
                <div key={groupTitle} className="search-result-group">
                  <h4 className="search-group-title">{groupTitle}</h4>
                  {groupedResults[groupTitle].map((item, index) => {
                    const Icon = item.IconComponent
                    return (
                      <div
                        key={index}
                        className="search-result-item"
                        onClick={() => handleItemClick(item.route, query)}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="search-item-icon">
                          <Icon size={16} strokeWidth={1.5} />
                        </span>
                        <div className="search-item-details">
                          <span className="search-item-title">{item.title}</span>
                          <span className="search-item-subtitle">{item.subtitle}</span>
                        </div>
                        <span className="search-item-action">Перейти</span>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          ) : (
            /* Beautiful empty state */
            <div className="search-empty-state" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <span className="search-empty-icon text-accent">
                <SearchIcon size={48} strokeWidth={1.5} />
              </span>
              <h3>Результатов не найдено</h3>
              <p>Попробуйте скорректировать запрос или поискать другое ключевое слово</p>
            </div>
          )}
        </div>

        {/* Footer controls bar */}
        <div className="search-footer-bar">
          <span className="search-logo-brand">OrdaQuest Command Menu</span>
          <div className="search-footer-hint">
            <span>Использовать стрелочки для навигации</span>
            <kbd>↵ Открыть</kbd>
          </div>
        </div>
      </div>
    </div>
  )
}
