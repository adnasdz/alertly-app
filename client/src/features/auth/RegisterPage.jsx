
import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'
import './auth.css'

export default function RegisterPage({ onRegisterSuccess, onShowLogin, onContinueAsGuest }) {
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

      const data = await response.json().catch(() => ({ error: 'The server is not responding. Try again in a moment.' }))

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
            placeholder="Number you got from the Alertly team"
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
          <PasswordInput
            id="register-password"
            name="password"
            value={form.password}
            onChange={updateField}
            placeholder="At least 8 characters"
            minLength={8}
            autoComplete="new-password"
          />

          <label htmlFor="register-confirm-password">Confirm password</label>
          <PasswordInput
            id="register-confirm-password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={updateField}
            placeholder="Repeat your password"
            autoComplete="new-password"
          />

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
          Each number is private and works once. This is a demo, so do not enter
          real identity card information. You can read what is stored
          on the Privacy page{' '}
          <button type="button" onClick={onContinueAsGuest}>without an account</button>.
        </p>
      </section>
    </main>
  )
}
