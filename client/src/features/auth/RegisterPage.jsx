
import { useState } from 'react'
import './auth.css'

export default function RegisterPage({ onRegisterSuccess, onShowLogin }) {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    identity_number: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          first_name: form.first_name,
          last_name: form.last_name,
          identity_number: form.identity_number,
          email: form.email,
          password: form.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Registration failed.')
      }

      onRegisterSuccess(data.user)
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  function PasswordToggle({ visible, onToggle }) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        style={{
          position: 'absolute',
          right: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'transparent',
          border: 'none',
          padding: '4px',
          width: 'auto',
          height: 'auto',
          cursor: 'pointer',
          color: 'inherit',
        }}
      >
        {visible ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3l18 18" />
            <path d="M10.6 10.6a2 2 0 002.8 2.8" />
            <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a16 16 0 01-3 3.8" />
            <path d="M6.2 6.2C3.5 8.1 2 12 2 12s4 7 10 7a10 10 0 004-.8" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">Alertly<span>.</span></div>

        <p className="auth-eyebrow">CREATE ACCOUNT</p>
        <h1>Join Alertly</h1>
        <p className="auth-description">
          Create an account to access the Alertly platform.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="register-first-name">First name</label>
          <input
            id="register-first-name"
            name="first_name"
            value={form.first_name}
            onChange={updateField}
            placeholder="Enter your first name"
            autoComplete="given-name"
            required
          />

          <label htmlFor="register-last-name">Last name</label>
          <input
            id="register-last-name"
            name="last_name"
            value={form.last_name}
            onChange={updateField}
            placeholder="Enter your last name"
            autoComplete="family-name"
            required
          />

          <label htmlFor="register-identity">Identity card number</label>
          <input
            id="register-identity"
            name="identity_number"
            value={form.identity_number}
            onChange={updateField}
            placeholder="Enter demo identity card number"
            autoComplete="off"
            required
          />

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={updateField}
              placeholder="Create a password"
              autoComplete="new-password"
              required
              style={{ paddingRight: '45px' }}
            />
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
            />
          </div>

          <label htmlFor="register-confirm-password">Confirm password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={updateField}
              placeholder="Repeat your password"
              autoComplete="new-password"
              required
              style={{ paddingRight: '45px' }}
            />
            <PasswordToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
            />
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <button type="button" onClick={onShowLogin}>
            Sign in
          </button>
        </p>

        <p className="auth-note">
          This project uses fictional demonstration identity records.
          Do not enter real identity card information.
        </p>
      </section>
    </main>
  )
}
