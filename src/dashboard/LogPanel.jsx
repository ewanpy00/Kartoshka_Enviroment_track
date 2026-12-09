import './LogPanel.css'

export default function LogPanel({ reasoning = [], pumpStatus = {} }) {
  const getStatusEmoji = (isPumping) => isPumping ? '🟢' : '🔴'

  return (
    <div className="log-panel card">
      <h3>Control Logic Reasoning</h3>
      <div className="log-content">
        {reasoning && reasoning.length > 0 ? (
          <ul className="log-list">
            {reasoning.map((line, i) => (
              <li key={i} className={line.includes('✓') ? 'active' : 'inactive'}>
                {line}
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-data">Waiting for sensor data...</p>
        )}

        <div className="pump-commands">
          <h4>Pump Commands</h4>
          <div className="commands-list">
            <div className="command">
              <span>{getStatusEmoji(pumpStatus?.wellToPalms)} Well → Palms</span>
            </div>
            <div className="command">
              <span>{getStatusEmoji(pumpStatus?.palmsToSalicornia)} Palms → Salicornia</span>
            </div>
            <div className="command">
              <span>{getStatusEmoji(pumpStatus?.salicorniaToShrimp)} Salicornia → Shrimp</span>
            </div>
            <div className="command">
              <span>{getStatusEmoji(pumpStatus?.shrimpToSalt)} Shrimp → Salt</span>
            </div>
            <div className="command">
              <span>{getStatusEmoji(pumpStatus?.flushSoil)} Soil Flush (Night)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
