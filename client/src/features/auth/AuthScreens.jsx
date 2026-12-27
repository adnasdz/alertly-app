import { useState } from 'react'
import ForgotPasswordPage from './ForgotPasswordPage.jsx'
import LoginPage from './LoginPage.jsx'
import RegisterPage from './RegisterPage.jsx'

/** Everything a signed-out visitor sees: sign in, register or reset the password. */
export default function AuthScreens({ initialMode = 'login', error, onClearError, onSuccess, onContinueAsGuest }) {
  const [mode, setMode] = useState(initialMode)

  function open(nextMode) {
    onClearError()
    setMode(nextMode)
  }

  return (
    <>
      {error && <p className="auth-error" role="alert">{error}</p>}

      {mode === 'login' && (
        <LoginPage
          onLoginSuccess={onSuccess}
          onShowRegister={() => open('register')}
          onShowReset={() => open('reset')}
          onContinueAsGuest={onContinueAsGuest}
        />
      )}

      {mode === 'register' && (
        <RegisterPage
          onRegisterSuccess={onSuccess}
          onShowLogin={() => open('login')}
          onContinueAsGuest={onContinueAsGuest}
        />
      )}

      {mode === 'reset' && (
        <ForgotPasswordPage onResetSuccess={onSuccess} onShowLogin={() => open('login')} />
      )}
    </>
  )
}
