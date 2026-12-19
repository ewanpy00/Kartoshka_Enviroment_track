import { Boxes, Cpu, Globe2, LineChart, Settings, Bell } from 'lucide-react'
import './Sidebar.css'

export const NAV = [
  // In pitch order: the product, the proof, the scale.
  { id: 'dashboard', label: 'Simulation', icon: Boxes },
  { id: 'hardware', label: 'Hardware', icon: Cpu },
  { id: 'scale', label: 'At Scale', icon: Globe2 },
  { id: 'data', label: 'Data', icon: LineChart },
  { id: 'notifications', label: 'Alerts', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings }
]

export default function Sidebar({ view, onChange }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1 className="brand" aria-label="Halocycle">
          <img src="/halocycle.svg" alt="" width="40" height="40" />
          <span>Halocycle</span>
        </h1>
        <p className="tagline">Closed-Loop Salinity Solution</p>
      </div>
      <nav className="sidebar-nav" aria-label="Main">
        {NAV.map((item) => {
          const Icon = item.icon
          const active = view === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item${active ? ' active' : ''}`}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
              title={item.label}
              onClick={() => onChange(item.id)}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
