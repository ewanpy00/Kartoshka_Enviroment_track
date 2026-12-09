import { useEffect, useRef, useState } from 'react'
import { X, LogIn } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import './Dialog.css'

export default function LoginDialog({ open, onClose }) {
  const { signIn } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const firstField = useRef(null)

  useEffect(() => {
    if (!open) return
    setUsername('')
    setPassword('')
    setError('')
    firstField.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const submit = (e) => {
    e.preventDefault()
    const result = signIn(username, password)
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
          <h3 id="login-title">Presenter sign-in</h3>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <form className="dialog-body" onSubmit={submit}>
          <label className="dialog-field">
            <span>Username</span>
            <input
              ref={firstField}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
              Sign in
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
