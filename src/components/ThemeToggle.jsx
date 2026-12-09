import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import './ThemeToggle.css'

const STORAGE_KEY = 'liwa-color-scheme'

const systemPrefersDark = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches

/**
 * Light/dark toggle.
 *
 * Starts from the OS preference and only writes data-theme once the user
 * chooses, so an untouched app keeps following the system. The stored choice
 * then wins over the media query (see index.css).
 */
export default function ThemeToggle() {
  const [scheme, setScheme] = useState(
    () => localStorage.getItem(STORAGE_KEY) || (systemPrefersDark() ? 'dark' : 'light')
  )

  useEffect(() => {
    document.documentElement.dataset.theme = scheme
    localStorage.setItem(STORAGE_KEY, scheme)
  }, [scheme])

  // Keep following the OS while the user has not expressed a preference.
  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) return
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setScheme(e.matches ? 'dark' : 'light')
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const isDark = scheme === 'dark'

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setScheme(isDark ? 'light' : 'dark')}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {isDark ? <Moon size={17} strokeWidth={2} /> : <Sun size={17} strokeWidth={2} />}
      </span>
    </button>
  )
}
