import { useState } from 'react'
import Dashboard from './dashboard/Dashboard'
import SimulatorPhase from './phases/SimulatorPhase'
import './App.css'

export default function App() {
  const [currentPhase, setCurrentPhase] = useState('simulator')

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Liwa Farms</h1>
            <p className="tagline">Closed-Loop Salinity Solution</p>
          </div>
          <div className="phase-selector">
            <label htmlFor="phase-dropdown">Phase:</label>
            <select
              id="phase-dropdown"
              value={currentPhase}
              onChange={(e) => setCurrentPhase(e.target.value)}
            >
              <option value="simulator">Phase 1: Simulator</option>
              <option value="hardware">Phase 2: Hardware (Coming soon)</option>
              <option value="farm">Phase 3: Real Farm (Coming soon)</option>
            </select>
          </div>
        </div>
      </header>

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
