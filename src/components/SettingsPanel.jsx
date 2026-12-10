import { useEffect } from 'react'
import { X, RotateCcw } from 'lucide-react'
import { SETTINGS_SCHEMA, useSettings } from '../settings/SettingsContext'
import './Dialog.css'

export default function SettingsPanel({ open, onClose }) {
  const { settings, setSetting, reset } = useSettings()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <div
        className="dialog wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="dialog-head">
          <h3 id="settings-title">Demo settings</h3>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <div className="dialog-body">
          {SETTINGS_SCHEMA.map((s) => (
            <div className="setting-row" key={s.key}>
              <div className="setting-head">
                <label htmlFor={`set-${s.key}`}>{s.label}</label>
                <span className="setting-value">
                  {Number(settings[s.key]).toFixed(s.step < 0.1 ? 2 : 1)}
                  {s.unit}
                </span>
              </div>
              <input
                id={`set-${s.key}`}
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
            <button type="button" className="dialog-btn primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
