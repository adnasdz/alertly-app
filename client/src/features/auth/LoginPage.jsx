
import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import PasswordInput from './PasswordInput.jsx'
import './auth.css'

export default function LoginPage({ onLoginSuccess, onShowRegister, onShowReset, onContinueAsGuest }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json().catch(() => ({ error: 'The server is not responding. Try again in a moment.' }))

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Login failed.')
      }

      onLoginSuccess(data.user)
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

        <p className="auth-eyebrow">WELCOME BACK</p>
        <h1>Sign in to your account</h1>
        <p className="auth-description">
          Sign in to access your Alertly account and map.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>

          <PasswordInput
            id="login-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
          />

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          <button type="button" onClick={onShowReset}>Forgot your password?</button>
        </p>

        <p className="auth-switch">
          Don't have an account?{' '}
          <button type="button" onClick={onShowRegister}>
            Create account
          </button>
        </p>

        <div className="auth-guest">
          <p>Need help now? Helplines, safety guides and the Safety Chatbot work without an account.</p>
          <Button fullWidth icon="lifebuoy" onClick={onContinueAsGuest}>Continue without an account</Button>
        </div>
      </section>
    </main>
  )
}
