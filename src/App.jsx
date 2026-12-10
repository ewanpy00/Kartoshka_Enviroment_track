import { useState } from 'react'
import { LogIn, LogOut, SlidersHorizontal } from 'lucide-react'
import Dashboard from './dashboard/Dashboard'
import SimulatorPhase from './phases/SimulatorPhase'
import Select from './components/Select'
import ThemeToggle from './components/ThemeToggle'
import LoginDialog from './components/LoginDialog'
import SettingsPanel from './components/SettingsPanel'
import { useAuth } from './auth/AuthContext'
import './App.css'

const PHASES = [
  { value: 'simulator', label: 'Phase 1: Simulator' },
  { value: 'hardware', label: 'Phase 2: Hardware', hint: 'Coming soon' },
  { value: 'farm', label: 'Phase 3: Real Farm', hint: 'Coming soon' }
]

export default function App() {
  const [currentPhase, setCurrentPhase] = useState('simulator')
  const [loginOpen, setLoginOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { isAdmin, user, signOut } = useAuth()

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Liwa Farms</h1>
            <p className="tagline">Closed-Loop Salinity Solution</p>
          </div>
          <div className="header-actions">
            {isAdmin && (
              <button
                type="button"
                className="header-btn"
                onClick={() => setSettingsOpen(true)}
                title="Demo settings"
              >
                <SlidersHorizontal size={16} strokeWidth={2} />
                <span>Settings</span>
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
            <div className="phase-selector">
              <span className="phase-selector-label" id="phase-label">
                Phase:
              </span>
              <Select
                id="phase-dropdown"
                label="Simulation phase"
                value={currentPhase}
                onChange={setCurrentPhase}
                options={PHASES}
              />
            </div>
          </div>
        </div>
      </header>

      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {currentPhase === 'simulator' && (
        <>
          <section className="hero-section">
            <div className="hero-content">
              <h2>Transform Salty Water into 5 Harvests</h2>
              <p>Convert rejected desalination brine into Salicornia, shrimp, salt, and fresh water—while restoring soil health.</p>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-value">50 kg</span>
                  <span className="stat-label">Salt Removed Daily</span>
                </div>
                <div className="stat">
                  <span className="stat-value">110 AED</span>
                  <span className="stat-label">Daily Revenue</span>
                </div>
                <div className="stat">
                  <span className="stat-value">40,150 AED</span>
                  <span className="stat-label">Annual Impact</span>
                </div>
              </div>
            </div>
          </section>

          <main className="app-main simulator-main">
            <SimulatorPhase />
          </main>
        </>
      )}

      {currentPhase === 'hardware' && (
        <main className="app-main">
          <div className="placeholder">
            <h2>Phase 2: Hardware Integration</h2>
            <p>Web Serial connection to Arduino coming soon...</p>
          </div>
        </main>
      )}

      {currentPhase === 'farm' && (
        <main className="app-main">
          <div className="placeholder">
            <h2>Phase 3: Real Farm Deployment</h2>
            <p>IoT cloud integration coming soon...</p>
          </div>
        </main>
      )}
    </div>
  )
}
