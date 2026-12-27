import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'
import './auth.css'

async function postJson(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({ error: 'The server is not responding. Try again in a moment.' }))

  if (!response.ok) throw new Error(data.error || 'The request failed. Please try again.')
  return data
}

/** Step one emails a code. Step two uses it to choose a new password and signs the user in. */
export default function ForgotPasswordPage({ onResetSuccess, onShowLogin }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event, action) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await action()
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  async function requestCode() {
    await postJson('/api/auth/password-reset/request', { email })
    setCodeSent(true)
  }

  async function savePassword() {
    if (password !== confirmPassword) throw new Error('Passwords do not match.')
    const data = await postJson('/api/auth/password-reset/confirm', { email, code, password })
    onResetSuccess(data.user)
  }

  function startAgain() {
    setCodeSent(false)
    setCode('')
    setError('')
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">Alertly<span>.</span></div>

        <p className="auth-eyebrow">PASSWORD RESET</p>
        <h1>{codeSent ? 'Choose a new password' : 'Forgot your password?'}</h1>
        <p className="auth-description" role="status">
          {codeSent
            ? `If ${email} has an account, a 6-digit code is on its way. It works for 15 minutes.`
            : 'Enter your email address and we will send you a reset code.'}
        </p>

        {codeSent ? (
          <form key="confirm" onSubmit={(event) => submit(event, savePassword)}>
            <label htmlFor="reset-code">Reset code</label>
            <input
              id="reset-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
            />

            <label htmlFor="reset-password">New password</label>
            <PasswordInput
              id="reset-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              autoComplete="new-password"
            />

            <label htmlFor="reset-confirm-password">Confirm new password</label>
            <PasswordInput
              id="reset-confirm-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your new password"
              autoComplete="new-password"
            />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save and sign in'}
            </button>
          </form>
        ) : (
          <form key="request" onSubmit={(event) => submit(event, requestCode)}>
            <label htmlFor="reset-email">Email address</label>
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send code'}
            </button>
          </form>
        )}

        {codeSent && (
          <p className="auth-switch">
            No code?{' '}
            <button type="button" onClick={startAgain}>Send a new one</button>
          </p>
        )}

        <p className="auth-switch">
          Remember your password?{' '}
          <button type="button" onClick={onShowLogin}>Sign in</button>
        </p>
      </section>
    </main>
  )
}
