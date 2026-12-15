import { useEffect, useRef, useState } from 'react'
import { LogIn, LogOut, Play, Square } from 'lucide-react'
import SimulatorPhase from './phases/SimulatorPhase'
import RealFarmPhase from './phases/RealFarmPhase'
import HardwarePhase from './phases/HardwarePhase'
import ThemeToggle from './components/ThemeToggle'
import LoginDialog from './components/LoginDialog'
import Sidebar, { NAV } from './components/Sidebar'
import { NotificationsPage, SettingsPage } from './pages/SectionPage'
import DataPage from './pages/DataPage'
import { useAuth } from './auth/AuthContext'
import { runPlatformDemo } from './demo/runPlatformDemo'
import DemoSubtitles from './demo/DemoSubtitles'
import './App.css'
import './demo/PlatformTheme.css'

export default function App() {
  const [view, setView] = useState('dashboard')
  const [demoOpen, setDemoOpen] = useState(false)
  const [demoError, setDemoError] = useState(null)
  const demoAbort = useRef(null)
  useEffect(() => {
    const stop = (event) => {
      if (event.key === 'Escape') demoAbort.current?.abort()
    }
    window.addEventListener('keydown', stop)
    return () => {
      window.removeEventListener('keydown', stop)
      demoAbort.current?.abort()
    }
  }, [])
  const startDemo = async () => {
    if (demoAbort.current) return
    setDemoError(null)
    const controller = new AbortController()
    demoAbort.current = controller
    setDemoOpen(true)
    try {
      await runPlatformDemo({ signal: controller.signal })
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Demo failed:', error)
        setDemoError(error.message || 'The demo could not continue.')
      }
    } finally {
      demoAbort.current = null
      setDemoOpen(false)
      document.querySelector('.demo-trigger')?.focus({ preventScroll: true })
    }
  }
  const [loginOpen, setLoginOpen] = useState(false)
  const { user, signOut } = useAuth()
  const pageTitle = NAV.find((item) => item.id === view)?.label ?? 'Dashboard'

  return (
    <div className="app">
      <Sidebar view={view} onChange={setView} />
      <DemoSubtitles onStop={() => demoAbort.current?.abort()} />
      {demoError && <div className="demo-error" role="alert">{demoError}<button type="button" onClick={() => setDemoError(null)}>Dismiss</button></div>}
      <div className="app-body">
        <header className="app-header">
          <div className="header-content">
            <div className="header-left">
              <p className="page-title">{pageTitle}</p>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="header-btn demo-trigger"
                onClick={() =>
                  demoOpen ? demoAbort.current?.abort() : startDemo()
                }
                aria-pressed={demoOpen}
              >
                {demoOpen ? <Square size={15} /> : <Play size={15} />}
                <span>{demoOpen ? 'Stop demo' : 'Demo'}</span>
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

        {(view === 'dashboard' || view === 'settings') && (
          <SimulatorPhase onNavigate={setView} />
        )}
        {view === 'hardware' && <HardwarePhase />}
        {view === 'scale' && <RealFarmPhase />}
        {view === 'data' && <DataPage />}
        {view === 'notifications' && <NotificationsPage />}
        {view === 'settings' && <SettingsPage />}
      </div>
    </div>
  )
}
