import { useState } from 'react'
import { LogIn, LogOut, Play } from 'lucide-react'
import SimulatorPhase from './phases/SimulatorPhase'
import RealFarmPhase from './phases/RealFarmPhase'
import HardwarePhase from './phases/HardwarePhase'
import ThemeToggle from './components/ThemeToggle'
import LoginDialog from './components/LoginDialog'
import Sidebar, { NAV } from './components/Sidebar'
import { NotificationsPage, SettingsPage } from './pages/SectionPage'
import DataPage from './pages/DataPage'
import { useAuth } from './auth/AuthContext'
import DemoFilm, { Welcome } from './film/DemoFilm'
import './App.css'
import './demo/PlatformTheme.css'

export default function App() {
  const [view, setView] = useState('dashboard')
  // The film is the front door: a welcome screen on open, replayed from the header.
  const [film, setFilm] = useState('welcome')
  const [loginOpen, setLoginOpen] = useState(false)
  const { user, signOut } = useAuth()
  const pageTitle = NAV.find((item) => item.id === view)?.label ?? 'Dashboard'

  if (film === 'welcome') {
    return <Welcome onPlay={() => setFilm('play')} onExplore={() => setFilm(null)} />
  }
  if (film === 'play') return <DemoFilm onExit={() => setFilm(null)} />

  return (
    <div className="app">
      <Sidebar view={view} onChange={setView} />
      <div className="app-body">
        <header className="app-header">
          <div className="header-content">
            <div className="header-left">
              <p className="page-title">{pageTitle}</p>
            </div>
            <div className="header-actions">
              <button type="button" className="header-btn demo-trigger" onClick={() => setFilm('play')}>
                <Play size={15} />
                <span>Demo</span>
              </button>
              {user ? (
                <button
                  type="button"
                  className="header-btn"
                  onClick={signOut}
                  title={`Signed in as ${user.email}`}
                >
                  <LogOut size={16} strokeWidth={2} />
                  <span>{user.label}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="header-btn"
                  onClick={() => setLoginOpen(true)}
                  title="Presenter sign-in"
                >
                  <LogIn size={16} strokeWidth={2} />
                  <span>Sign in</span>
                </button>
              )}

              <ThemeToggle />
            </div>
          </div>
        </header>

        <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />

        {/* Not rendered under the film: it runs its own copies, and two 3D scenes would compete. */}
        {!film && (
          <>
            {(view === 'dashboard' || view === 'settings') && (
              <SimulatorPhase onNavigate={setView} />
            )}
            {view === 'hardware' && <HardwarePhase />}
            {view === 'scale' && <RealFarmPhase />}
            {view === 'data' && <DataPage />}
            {view === 'notifications' && <NotificationsPage />}
            {view === 'settings' && <SettingsPage />}
          </>
        )}
      </div>
    </div>
  )
}
