import { useState, useEffect } from 'react'
import { getKnowledgeData } from '../utils/db'
import { useProgress } from '../store/useProgress'
import batuPortrait from '../assets/batu_khan_portrait.png'
import uzbekPortrait from '../assets/uzbek_khan_portrait.png'
import berkePortrait from '../assets/berke_khan_portrait.png'
import janibekPortrait from '../assets/janibek_khan_portrait.png'
import tokhtamyshPortrait from '../assets/tokhtamysh_khan_portrait.png'
import './Khans.css'

export default function Khans() {
  const { recordKhanViewed, checkAchievements } = useProgress()
  const [khans, setKhans] = useState([])
  const [selectedKhan, setSelectedKhan] = useState(null)
  const [filterEra, setFilterEra] = useState('Все')
  const [loading, setLoading] = useState(true)

  const eras = ['Все', 'Основание', 'Становление', 'Расцвет', 'Закат']

  useEffect(() => {
    async function loadKhans() {
      try {
        const rawKhans = await getKnowledgeData('khans.json')
        if (Array.isArray(rawKhans)) {
          // Process and map raw khans to matching eras
          const processed = rawKhans.map((khan, index) => {
            let era = 'Основание'
            if (khan.name === 'Берке') era = 'Становление'
            if (khan.name === 'Узбек-хан' || khan.name === 'Джанибек') era = 'Расцвет'
            if (khan.name === 'Тохтамыш') era = 'Закат'

            return {
              ...khan,
              id: index + 1,
              era
            }
          })
          setKhans(processed)
          setSelectedKhan(processed[0] || null)
          
          // Log viewing first khan to start tracker
          if (processed[0]) {
            recordKhanViewed(processed[0].name)
            checkAchievements()
          }
        }
      } catch (error) {
        console.error('Failed to load khans:', error)
      } finally {
        setLoading(false)
      }
    }
    loadKhans()
  }, [])

  const getPortrait = (name) => {
    if (name === 'Батый') return batuPortrait
    if (name === 'Узбек-хан') return uzbekPortrait
    if (name === 'Берке') return berkePortrait
    if (name === 'Джанибек') return janibekPortrait
    if (name === 'Тохтамыш') return tokhtamyshPortrait
    return null
  }

  const handleSelectKhan = (khan) => {
    setSelectedKhan(khan)
    recordKhanViewed(khan.name)
    checkAchievements()
  }

  if (loading) {
    return (
      <div className="khans-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка биографий ханов...
      </div>
    )
  }

  const filteredKhans = filterEra === 'Все'
    ? khans
    : khans.filter(k => k.era === filterEra)

  return (
    <div className="khans-page animate-fade-in">
      <header className="khans-header">
        <h1 className="khans-title animate-fade-in-up font-display">Галерея Ханов</h1>
        <p className="khans-subtitle animate-fade-in-up stagger-1">
          Великие правители Улуса Джучи, сформировавшие облик Великой степи
        </p>

        {/* Filter Era */}
        <div className="khans-filters animate-fade-in-up stagger-2">
          {eras.map(era => (
            <button
              key={era}
              className={`khan-filter-btn ${filterEra === era ? 'active' : ''}`}
              onClick={() => setFilterEra(era)}
            >
              {era}
            </button>
          ))}
        </div>
      </header>

      <div className="khans-content">
        {/* Exhibition Grid */}
        <div className="khans-exhibition animate-fade-in-up stagger-3">
          {filteredKhans.map((khan) => {
            const portrait = getPortrait(khan.name)
            return (
              <div
                key={khan.id}
                className={`khan-exhibit-card glass-card ${selectedKhan?.id === khan.id ? 'active' : ''}`}
                onClick={() => handleSelectKhan(khan)}
              >
                <div className="khan-exhibit-image-container">
                  {portrait ? (
                    <img src={portrait} alt={khan.name} className="khan-exhibit-portrait" />
                  ) : (
                    <div className="khan-exhibit-monogram">
                      <span>{khan.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="khan-exhibit-overlay" />
                  <span className="khan-exhibit-years">{khan.years}</span>
                </div>
                <div className="khan-exhibit-info">
                  <h3 className="khan-exhibit-name font-display">{khan.name}</h3>
                  <p className="khan-exhibit-title">{khan.title}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Selected Khan Museum Showcase Details */}
        {selectedKhan && (
          <div className="khans-showcase animate-fade-in-up stagger-4">
            <div className="khans-showcase-sticky glass-card">
              <div className="khans-showcase-portrait-wrapper">
                {getPortrait(selectedKhan.name) ? (
                  <img
                    src={getPortrait(selectedKhan.name)}
                    alt={selectedKhan.name}
                    className="khans-showcase-portrait"
                  />
                ) : (
                  <div className="khans-showcase-monogram-large">
                    <span>{selectedKhan.name.charAt(0)}</span>
                  </div>
                )}
                <div className="khans-showcase-portrait-border" />
              </div>

              <div className="khans-showcase-details">
                <span className="khans-showcase-era">{selectedKhan.era}</span>
                <h2 className="khans-showcase-name font-display">{selectedKhan.name}</h2>
                <div className="khans-showcase-years-badge">{selectedKhan.years} (правление: {selectedKhan.reignYears})</div>
                <h4 className="khans-showcase-title text-accent">{selectedKhan.title}</h4>
                
                <div className="khans-biography-section">
                  <p className="khans-showcase-desc">{selectedKhan.biography}</p>
                </div>

                {selectedKhan.achievements && selectedKhan.achievements.length > 0 && (
                  <div className="khans-achievements-list-wrapper" style={{ marginTop: '16px' }}>
                    <h5 className="section-small-title text-accent" style={{ fontSize: '0.8rem', marginBottom: '8px' }}>
                      Ключевые достижения
                    </h5>
                    <ul style={{ paddingLeft: '16px', margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                      {selectedKhan.achievements.map((ach, idx) => (
                        <li key={idx} style={{ marginBottom: '4px' }}>{ach}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedKhan.legacy && (
                  <div className="khans-legacy-section" style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                    <h5 className="section-small-title text-accent" style={{ fontSize: '0.8rem', marginBottom: '4px' }}>
                      Наследие
                    </h5>
                    <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.88rem', margin: 0 }}>
                      {selectedKhan.legacy}
                    </p>
                  </div>
                )}

                <div className="khans-showcase-stats">
                  <div className="khans-showcase-stat">
                    <span className="stat-label">Династия</span>
                    <span className="stat-value">Джучиды</span>
                  </div>
                  <div className="khans-showcase-stat">
                    <span className="stat-label">Государство</span>
                    <span className="stat-value">Улуг Улус</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
