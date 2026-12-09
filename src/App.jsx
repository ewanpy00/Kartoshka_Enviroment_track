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
          <h1>Liwa Farms Closed-Loop Salinity Solution</h1>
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

      <main className="app-main">
        {currentPhase === 'simulator' && <SimulatorPhase />}
        {currentPhase === 'hardware' && (
          <div className="placeholder">
            <h2>Phase 2: Hardware Integration</h2>
            <p>Web Serial connection to Arduino coming soon...</p>
          </div>
        )}
        {currentPhase === 'farm' && (
          <div className="placeholder">
            <h2>Phase 3: Real Farm Deployment</h2>
            <p>IoT cloud integration coming soon...</p>
          </div>
        )}
      </main>
    </div>
  )
}
