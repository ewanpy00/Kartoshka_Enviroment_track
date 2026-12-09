import { Check, X } from 'lucide-react'
import './LogPanel.css'

const PUMPS = [
  { key: 'wellToPalms', label: 'Well → Palms' },
  { key: 'palmsToSalicornia', label: 'Palms → Salicornia' },
  { key: 'salicorniaToShrimp', label: 'Salicornia → Shrimp' },
  { key: 'shrimpToSalt', label: 'Shrimp → Salt' },
  { key: 'flushSoil', label: 'Soil Flush (Night)' }
]

export default function LogPanel({ reasoning = [], pumpStatus = {} }) {
  return (
    <div className="log-panel card">
      <h3>Control Logic Reasoning</h3>
      <div className="log-content">
        {reasoning && reasoning.length > 0 ? (
          <ul className="log-list">
            {reasoning.map((line, i) => {
              const isActive = line.includes('✓')
              // The engine prefixes each line with ✓/✗; render that as an icon
              // and show the remaining text on its own.
              const text = line.replace(/^[✓✗]\s*/, '')
              return (
                <li key={i} className={isActive ? 'active' : 'inactive'}>
                  <span className="log-mark" aria-hidden="true">
                    {isActive ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}
                  </span>
                  <span>{text}</span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="no-data">Waiting for sensor data...</p>
        )}

        <div className="pump-commands">
          <h4>Pump Commands</h4>
          <div className="commands-list">
            {PUMPS.map(({ key, label }) => (
              <div
                key={key}
                className={`command ${pumpStatus?.[key] ? 'active' : 'inactive'}`}
              >
                <span className="command-dot" aria-hidden="true" />
                <span>{label}</span>
                <span className="command-state">
                  {pumpStatus?.[key] ? 'ON' : 'OFF'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
