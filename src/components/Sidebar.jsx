import { LayoutDashboard, Cpu, Sprout, LineChart, Settings, Bell } from 'lucide-react'
import logo from '../../assets/logo_l.png'
import './Sidebar.css'

export const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'hardware', label: 'Hardware', icon: Cpu },
  { id: 'farms', label: 'Farms', icon: Sprout },
  { id: 'analytics', label: 'Analytics', icon: LineChart },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'notifications', label: 'Notifications', icon: Bell }
]

export default function Sidebar({ view, onChange }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1 className="brand">
          <img src={logo} alt="Liwa Farms" className="brand-logo" />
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
