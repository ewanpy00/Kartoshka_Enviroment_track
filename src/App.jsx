import { useState } from 'react'
import { LogIn, LogOut } from 'lucide-react'
import SimulatorPhase from './phases/SimulatorPhase'
import Select from './components/Select'
import ThemeToggle from './components/ThemeToggle'
import LoginDialog from './components/LoginDialog'
import Sidebar, { NAV } from './components/Sidebar'
import { FarmsPage, AnalyticsPage, NotificationsPage, SettingsPage } from './pages/SectionPage'
import { useAuth } from './auth/AuthContext'
import './App.css'

const PHASES = [
  { value: 'simulator', label: 'Phase 1: Simulator' },
  { value: 'hardware', label: 'Phase 2: Hardware', hint: 'Coming soon' },
  { value: 'farm', label: 'Phase 3: Real Farm', hint: 'Coming soon' }
]

export default function App() {
  const [currentPhase, setCurrentPhase] = useState('simulator')
  const [view, setView] = useState('dashboard')
  const [loginOpen, setLoginOpen] = useState(false)
  const { user, signOut } = useAuth()
  const pageTitle = NAV.find((item) => item.id === view)?.label ?? 'Dashboard'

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
            {(view === 'dashboard' || view === 'settings') && (
              <div className="phase-selector">
                <Select
                  id="phase-dropdown"
                  label="Simulation phase"
                  value={currentPhase}
                  onChange={setCurrentPhase}
                  options={PHASES}
                />
              </div>
            )}
          </div>
        </div>
      </header>

      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />

      {(view === 'dashboard' || view === 'settings') && currentPhase === 'simulator' && <SimulatorPhase onNavigate={setView} />}
      {(view === 'dashboard' || view === 'settings') && currentPhase === 'hardware' && (
        <main className="app-main">
          <div className="placeholder">
            <h2>Phase 2: Hardware Integration</h2>
            <p>Web Serial connection to Arduino coming soon...</p>
          </div>
        </main>
      )}
      {(view === 'dashboard' || view === 'settings') && currentPhase === 'farm' && (
        <main className="app-main">
          <div className="placeholder">
            <h2>Phase 3: Real Farm Deployment</h2>
            <p>IoT cloud integration coming soon...</p>
          </div>
        </main>
      )}
      {view === 'farms' && <FarmsPage />}
      {view === 'analytics' && <AnalyticsPage />}
      {view === 'notifications' && <NotificationsPage />}
      {view === 'settings' && <SettingsPage />}
      </div>
    </div>
  )
}
