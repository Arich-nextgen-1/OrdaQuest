import { Outlet, useLocation, Link } from 'react-router-dom'
import Sidebar from './Sidebar'
import ArtworkBackground from './ArtworkBackground'
import { MessageSquare } from 'lucide-react'
import './Layout.css'

export default function Layout({ userName }) {
  const location = useLocation()
  const isMapPage = location.pathname === '/map'
  const isAiPage = location.pathname === '/ai'

  return (
    <div className="layout">
      <Sidebar userName={userName} />
      <main className={`layout-main ${isMapPage ? 'layout-main--map' : ''}`}>
        {!isMapPage && <ArtworkBackground />}
        <div className={`layout-content ${isMapPage ? 'layout-content--map' : ''}`}>
          <Outlet />
        </div>
      </main>

      {/* Floating AI button — hidden on the AI page itself */}
      {!isAiPage && (
        <Link to="/ai" className="layout-fab-ai" title="ИИ-Историк">
          <MessageSquare size={20} strokeWidth={1.8} />
        </Link>
      )}
    </div>
  )
}
