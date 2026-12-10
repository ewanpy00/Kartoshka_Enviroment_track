import { useEffect, useState } from 'react'
import { X, LogIn } from 'lucide-react'
import { useAuth, DEMO_ACCOUNTS } from '../auth/AuthContext'
import './Dialog.css'

/**
 * Pick a role and the credentials fill themselves in, so signing in during a
 * demo costs one extra click rather than any typing.
 */
export default function LoginDialog({ open, onClose }) {
  const { signIn } = useAuth()
  const [roleIndex, setRoleIndex] = useState(0)
  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email)
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setRoleIndex(0)
    setEmail(DEMO_ACCOUNTS[0].email)
    setPassword(DEMO_ACCOUNTS[0].password)
    setError('')
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const pickRole = (i) => {
    setRoleIndex(i)
    setEmail(DEMO_ACCOUNTS[i].email)
    setPassword(DEMO_ACCOUNTS[i].password)
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const result = signIn(email, password)
    if (result.ok) onClose()
    else setError(result.error)
  }

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="dialog-head">
          <h3 id="login-title">Sign in</h3>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <form className="dialog-body" onSubmit={submit}>
          <div className="role-picker" role="radiogroup" aria-label="Role">
            {DEMO_ACCOUNTS.map((a, i) => (
              <button
                key={a.role}
                type="button"
                role="radio"
                aria-checked={i === roleIndex}
                className={`role-card ${i === roleIndex ? 'is-active' : ''}`}
                onClick={() => pickRole(i)}
              >
                <strong>{a.label}</strong>
                <em>{a.blurb}</em>
              </button>
            ))}
          </div>

          <label className="dialog-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </label>

          <label className="dialog-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>

          {error && <p className="dialog-error">{error}</p>}

          <p className="dialog-note">
            Demo gate only — it hides the tuning panel during a presentation. It
            is not security: the check runs in the browser.
          </p>

          <div className="dialog-actions">
            <button type="button" className="dialog-btn ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="dialog-btn primary">
              <LogIn size={14} strokeWidth={2.5} />
              Sign in as {DEMO_ACCOUNTS[roleIndex].label}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
