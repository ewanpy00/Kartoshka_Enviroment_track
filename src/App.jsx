import { useEffect, useRef, useState } from 'react'
import { LogIn, LogOut, Pause, Play, Square } from 'lucide-react'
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
  const [demoPaused, setDemoPaused] = useState(false)
  const [demoError, setDemoError] = useState(null)
  const demoAbort = useRef(null)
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
      if (demoAbort.current === controller) {
        demoAbort.current = null
        setDemoOpen(false)
        setDemoPaused(false)
      }
    }
  }
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape' || !demoAbort.current) return
      window.dispatchEvent(new CustomEvent('platform-demo-control', { detail: { action: 'pause', paused: true } }))
    }
    const onState = ({ detail }) => setDemoPaused(!!detail?.paused)
    const onControl = ({ detail }) => {
      if (detail?.action === 'end') demoAbort.current?.abort()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('platform-demo-state', onState)
    window.addEventListener('platform-demo-control', onControl)
    if (!window.__skipDemoAutostart) startDemo()
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('platform-demo-state', onState)
      window.removeEventListener('platform-demo-control', onControl)
      demoAbort.current?.abort()
      demoAbort.current = null
    }
  }, [])
  const [loginOpen, setLoginOpen] = useState(false)
  const { user, signOut } = useAuth()
  const pageTitle = NAV.find((item) => item.id === view)?.label ?? 'Dashboard'

  return (
    <div className="app">
      <Sidebar view={view} onChange={setView} />
      <DemoSubtitles />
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
                  demoOpen
                    ? window.dispatchEvent(new CustomEvent('platform-demo-control', { detail: { action: 'pause' } }))
                    : startDemo()
                }
                aria-pressed={demoOpen && !demoPaused}
              >
                {demoOpen && !demoPaused ? <Pause size={15} /> : <Play size={15} />}
                <span>{demoOpen ? (demoPaused ? 'Resume' : 'Pause') : 'Demo'}</span>
              </button>
              {demoOpen && (
                <button
                  type="button"
                  className="header-btn"
                  onClick={() => window.dispatchEvent(new CustomEvent('platform-demo-control', { detail: { action: 'end' } }))}
                >
                  <Square size={15} />
                  <span>Stop</span>
                </button>
              )}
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
