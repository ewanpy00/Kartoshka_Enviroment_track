import { RotateCcw } from 'lucide-react'
import { SETTINGS_SCHEMA, useSettings } from '../settings/SettingsContext'
import '../components/Dialog.css'
import './SectionPage.css'

export function FarmsPage() {
  return (
    <main className="app-main">
      <section className="section-page">
        <h2>Farms</h2>
        <p>One closed loop is running in the simulator. Another site will be listed here when it is connected.</p>
        <article className="section-card">
          <h3>Liwa closed loop</h3>
          <p>Palms, salicornia, shrimp, salt pans, and soil, sharing one water circuit.</p>
          <span className="section-status">Simulated</span>
        </article>
      </section>
    </main>
  )
}

export function AnalyticsPage() {
  return (
    <main className="app-main">
      <section className="section-page">
        <h2>Analytics</h2>
        <p>
          Salt removed, daily revenue, and the salinity chart stay on the Dashboard.
          This page will compare those series once more than one farm is recording.
        </p>
      </section>
    </main>
  )
}

export function NotificationsPage() {
  return (
    <main className="app-main">
      <section className="section-page">
        <h2>Notifications</h2>
        <p>No alerts. A pump that disagrees with the control logic will show up here, from the sensor reading, not as a guess.</p>
      </section>
    </main>
  )
}

export function SettingsPage() {
  const { settings, setSetting, reset } = useSettings()

  return (
    <aside className="settings-drawer" aria-label="Settings">
      <h2>Settings</h2>
      <p>These apply to the farm on screen. Travel and hold change the tour while it is playing.</p>
      <div className="section-card settings-card">
        {SETTINGS_SCHEMA.map((s) => (
          <div className="setting-row" key={s.key}>
            <div className="setting-head">
              <label htmlFor={`page-${s.key}`}>{s.label}</label>
              <span className="setting-value">
                {Number(settings[s.key]).toFixed(s.step < 0.1 ? 2 : 1)}
                {s.unit}
              </span>
            </div>
            <input
              id={`page-${s.key}`}
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={settings[s.key]}
              onChange={(e) => setSetting(s.key, parseFloat(e.target.value))}
            />
            <span className="setting-hint">{s.hint}</span>
          </div>
        ))}
        <div className="dialog-actions">
          <button type="button" className="dialog-btn ghost" onClick={reset}>
            <RotateCcw size={13} strokeWidth={2.5} />
            Reset
          </button>
        </div>
      </div>
    </aside>
  )
}
