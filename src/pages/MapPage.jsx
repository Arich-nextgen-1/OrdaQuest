import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { getKnowledgeData } from '../utils/db'
import { useProgress } from '../store/useProgress'
import './MapPage.css'

export default function MapPage() {
  const navigate = useNavigate()
  const { recordMapVisit, checkAchievements } = useProgress()
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])

  // Load cities JSON data
  useEffect(() => {
    async function loadCitiesData() {
      try {
        const rawCities = await getKnowledgeData('cities.json')
        if (Array.isArray(rawCities)) {
          const processed = rawCities.map((city, idx) => ({
            ...city,
            id: idx + 1,
            lng: city.lon // Map lon to lng
          }))
          setCities(processed)
        }
      } catch (error) {
        console.error('Failed to load cities for map:', error)
      } finally {
        setLoading(false)
      }
    }
    loadCitiesData()
  }, [])

  // Initialize map and markers after loading cities data
  useEffect(() => {
    if (loading || cities.length === 0 || mapRef.current) return

    // Center view
    const initialLat = 47.0
    const initialLng = 60.0
    const initialZoom = 4.5

    // Initialize leaflet map instance
    const map = L.map(mapContainerRef.current, {
      zoomControl: false, 
      attributionControl: false 
    }).setView([initialLat, initialLng], initialZoom)

    // CartoDB Dark Matter tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18
    }).addTo(map)

    mapRef.current = map

    // Custom marker ring icon
    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div class="pin-ring">
          <div class="pin-dot"></div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    })

    // Add markers
    const markerGroup = L.featureGroup()
    
    cities.forEach((loc) => {
      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon }).addTo(map)
      markerGroup.addLayer(marker)
      
      marker.on('click', () => {
        setSelectedLocation(loc)
        recordMapVisit(loc.name)
        checkAchievements()
        map.flyTo([loc.lat, loc.lng], 6, {
          duration: 1.2,
          easeLinearity: 0.25
        })
      })
    })

    // Adjust zoom boundary to fit markers
    if (cities.length > 0) {
      map.fitBounds(markerGroup.getBounds(), { padding: [50, 50] })
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [loading, cities])

  // Zoom controls helper
  const handleZoom = (type) => {
    if (!mapRef.current) return
    if (type === 'in') {
      mapRef.current.zoomIn()
    } else {
      mapRef.current.zoomOut()
    }
  }

  // Reset view to original state
  const handleResetView = () => {
    if (!mapRef.current || cities.length === 0) return
    mapRef.current.flyTo([47.0, 60.0], 4.5, { duration: 1.2 })
    setSelectedLocation(null)
  }

  // Handle searching locations
  const handleSearchChange = (e) => {
    const query = e.target.value
    setSearchQuery(query)
    if (query.trim() === '') {
      setSearchResults([])
    } else {
      const filtered = cities.filter(loc =>
        loc.name.toLowerCase().includes(query.toLowerCase())
      )
      setSearchResults(filtered)
    }
  }

  const handleSelectSearchResult = (loc) => {
    setSelectedLocation(loc)
    recordMapVisit(loc.name)
    checkAchievements()
    setSearchQuery('')
    setSearchResults([])
    if (mapRef.current) {
      mapRef.current.flyTo([loc.lat, loc.lng], 6.5, { duration: 1.2 })
    }
  }

  const handleAskAI = (cityName) => {
    navigate(`/ai?prompt=Расскажи подробно о городе/месте ${cityName} времен Золотой Орды и его исторической роли.`)
  }

  if (loading) {
    return (
      <div className="map-page-loading" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
        Загрузка карты и исторических меток...
      </div>
    )
  }

  return (
    <div className="map-page-container animate-fade-in">
      {/* Map Leaflet Canvas */}
      <div ref={mapContainerRef} className="map-canvas" />

      {/* Floating Header & Search */}
      <div className="map-floating-search-container">
        <div className="map-search-bar glass-card">
          <svg className="map-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Поиск городов и столиц..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
          {searchQuery && (
            <button className="map-clear-search" onClick={() => { setSearchQuery(''); setSearchResults([]); }}>
              ✕
            </button>
          )}
        </div>

        {/* Search Results list */}
        {searchResults.length > 0 && (
          <div className="map-search-results glass-card animate-fade-in-up">
            {searchResults.map((loc) => (
              <div
                key={loc.id}
                className="map-search-item"
                onClick={() => handleSelectSearchResult(loc)}
              >
                <span className="map-search-item-dot" style={{ backgroundColor: 'var(--accent)' }} />
                <div className="map-search-item-info">
                  <div className="map-search-item-name">{loc.name}</div>
                  <div className="map-search-item-type">{loc.significance}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Side Info Panel */}
      {selectedLocation && (
        <div className="map-info-panel glass-card animate-fade-in-up">
          <button className="map-info-close" onClick={() => setSelectedLocation(null)}>
            ✕
          </button>
          <div className="map-info-header">
            <span className="map-info-tag">{selectedLocation.significance} ({selectedLocation.period})</span>
            <h2 className="map-info-title font-display">{selectedLocation.name}</h2>
          </div>
          <p className="map-info-description">{selectedLocation.description}</p>
          
          {selectedLocation.historicalFact && (
            <div className="map-info-fact-block" style={{ marginTop: '12px', borderLeft: '2px solid var(--accent)', paddingLeft: '10px' }}>
              <span className="text-accent" style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '2px' }}>
                Исторический факт:
              </span>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                {selectedLocation.historicalFact}
              </p>
            </div>
          )}

          <div className="map-info-coordinates">
            <span>Координаты:</span>
            <code>{selectedLocation.lat.toFixed(3)}° N, {selectedLocation.lng.toFixed(3)}° E</code>
          </div>
          <button className="map-info-action accent-button" onClick={() => handleAskAI(selectedLocation.name)}>
            Спросить ИИ
          </button>
        </div>
      )}

      {/* Floating Controls */}
      <div className="map-controls">
        <button className="map-control-btn glass-card" onClick={() => handleZoom('in')} title="Приблизить">
          ＋
        </button>
        <button className="map-control-btn glass-card" onClick={() => handleZoom('out')} title="Отдалить">
          －
        </button>
        <button className="map-control-btn glass-card map-control-btn-reset" onClick={handleResetView} title="Сбросить карту">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 3h6v6" />
            <path d="M9 21H3v-6" />
            <path d="M21 3l-7 7" />
            <path d="M3 21l7-7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
