import { createContext, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Presenter tunables. Driven off a schema so adding another knob is one entry
 * here — the settings panel renders whatever it finds.
 */
export const SETTINGS_SCHEMA = [
  {
    key: 'tourTravel',
    label: 'Travel time',
    hint: 'Seconds the camera takes to move between stages',
    min: 0.6,
    max: 8,
    step: 0.1,
    unit: 's',
    default: 2.9
  },
  {
    key: 'tourHold',
    label: 'Hold time',
    hint: 'Seconds the camera rests on each stage',
    min: 0.5,
    max: 10,
    step: 0.1,
    unit: 's',
    default: 3.6
  },
  {
    key: 'flowSpeed',
    label: 'Water speed',
    hint: 'How fast droplets travel along the pipes',
    min: 0.05,
    max: 1.5,
    step: 0.01,
    unit: '×',
    default: 0.33
  },
  {
    key: 'cameraArc',
    label: 'Camera arc',
    hint: 'How high the camera lifts mid-move. 0 is a flat dolly',
    min: 0,
    max: 12,
    step: 0.5,
    unit: 'm',
    default: 4
  },
  {
    key: 'idleDrift',
    label: 'Idle drift',
    hint: 'Gentle hand-held sway once the camera settles. 0 locks it off',
    min: 0,
    max: 3,
    step: 0.1,
    unit: '×',
    default: 1
  }
]

export const DEFAULT_SETTINGS = Object.fromEntries(
  SETTINGS_SCHEMA.map((s) => [s.key, s.default])
)

const STORAGE_KEY = 'liwa-demo-settings'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      // Merge over defaults so a new schema entry does not come back undefined.
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS
    } catch {
      return DEFAULT_SETTINGS
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  const value = useMemo(
    () => ({
      settings,
      setSetting: (key, val) => setSettings((s) => ({ ...s, [key]: val })),
      reset: () => setSettings(DEFAULT_SETTINGS)
    }),
    [settings]
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>')
  return ctx
}
