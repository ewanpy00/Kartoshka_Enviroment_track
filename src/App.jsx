import { useState } from 'react'
import { LogIn, LogOut, PlayCircle, StopCircle } from 'lucide-react'
import SimulatorPhase from './phases/SimulatorPhase'
import RealFarmPhase from './phases/RealFarmPhase'
import HardwarePhase from './phases/HardwarePhase'
import ThemeToggle from './components/ThemeToggle'
import LoginDialog from './components/LoginDialog'
import Sidebar, { NAV } from './components/Sidebar'
import { NotificationsPage, SettingsPage } from './pages/SectionPage'
import DataPage from './pages/DataPage'
import SubtitleBar from './demo/SubtitleBar'
import { useDemo } from './demo/DemoContext'
import { useAuth } from './auth/AuthContext'
import './App.css'

export default function App() {
  const [view, setView] = useState('dashboard')
  const [loginOpen, setLoginOpen] = useState(false)
  const { user, signOut } = useAuth()
  const demo = useDemo()

  // While the guided pitch runs it owns the page, so the script decides what is
  // on screen and the sidebar selection follows along rather than leading.
  const shown = demo.running && demo.directives.view ? demo.directives.view : view
  const pageTitle = NAV.find((item) => item.id === shown)?.label ?? 'Dashboard'

  return (
    <div className={`app${demo.running ? ' is-demo' : ''}`}>
      <Sidebar view={shown} onChange={setView} />
      <div className="app-body">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <p className="page-title">{pageTitle}</p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className={`header-btn demo-trigger${demo.running ? ' is-running' : ''}`}
              onClick={demo.running ? demo.stop : demo.start}
              title={demo.running ? 'End the guided demo (esc)' : 'Play the guided demo'}
            >
              {demo.running ? (
                <StopCircle size={16} strokeWidth={2} />
              ) : (
                <PlayCircle size={16} strokeWidth={2} />
              )}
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

      {(shown === 'dashboard' || shown === 'settings') && <SimulatorPhase onNavigate={setView} />}
      {shown === 'hardware' && <HardwarePhase />}
      {shown === 'scale' && <RealFarmPhase />}
      {shown === 'data' && <DataPage />}
      {shown === 'notifications' && <NotificationsPage />}
      {shown === 'settings' && <SettingsPage />}
      </div>

      <SubtitleBar />
    </div>
  )
}
