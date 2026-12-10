import { createContext, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Demo sign-in for the presenter's tuning controls.
 *
 * NOT SECURITY. This runs entirely in the browser, the credential below ships
 * inside the JS bundle, and the signed-in flag lives in localStorage — anyone
 * can read it or set it from devtools. It exists only to keep the settings
 * panel out of the way during a demo. Never put anything sensitive behind it;
 * real access control needs a server that verifies the password.
 */
export const DEMO_ACCOUNTS = [
  {
    role: 'admin',
    label: 'Admin',
    blurb: 'Adds the Settings panel for tuning the demo',
    email: 'admin@liwa.farm',
    password: 'liwa2026'
  },
  {
    role: 'viewer',
    label: 'Viewer',
    blurb: 'Standard view, no tuning controls',
    email: 'viewer@liwa.farm',
    password: 'viewer'
  }
]

const STORAGE_KEY = 'liwa-demo-session'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  }, [user])

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      signIn: (email, password) => {
        const match = DEMO_ACCOUNTS.find(
          (a) => a.email === email.trim().toLowerCase() && a.password === password
        )
        if (!match) return { ok: false, error: 'Incorrect email or password.' }
        setUser({ email: match.email, label: match.label, role: match.role })
        return { ok: true }
      },
      signOut: () => setUser(null)
    }),
    [user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
