import { lazy, Suspense, useState } from 'react'
import AuthenticatedApp from './AuthenticatedApp.jsx'
import { useAppNavigation } from './useAppNavigation.js'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import PrototypeDialog from './components/PrototypeDialog.jsx'
import AuthScreens from './features/auth/AuthScreens.jsx'
import { useSession } from './features/auth/useSession.js'
import GuestApp from './features/guest/GuestApp.jsx'
import { useGuide } from './features/guide/useGuide.js'
import { useEmergencyContact } from './features/settings/useEmergencyContact.js'
import { usePreferences } from './features/settings/usePreferences.js'
import { DiscreetPage } from './features/silent-support/discreet/DiscreetPage.jsx'
import {
  rememberDiscreet,
  wasDiscreet,
} from './features/silent-support/discreet/discreetStorage.js'
import { removeAccountEntries } from './storageKeys.js'
import { stopAlertSound } from './features/alerts/alertSound.js'
import './styles/app-shell.css'
import './styles/header-navigation.css'
import './styles/theme.css'
import './styles/mobile-navigation.css'
import './styles/motion.css'

// Only admins download the admin code
const AdminDashboard = lazy(() => import('./features/admin/AdminDashboard.jsx'))

const PROTOTYPE_STORAGE_KEY = 'alertly.prototypeAcknowledged.v1'

function needsAcknowledgement() {
  try {
    return localStorage.getItem(PROTOTYPE_STORAGE_KEY) !== 'true'
  } catch {
    return true
  }
}

export default function App() {
  const session = useSession()
  const {
    currentUser, authLoading, authError, setAuthError, startSession, clearSession,
    requestLogout, logoutLoading,
  } = session
  const preferences = usePreferences()
  const { theme, textSize } = preferences
  const userId = currentUser?.id ?? null
  const contact = useEmergencyContact(userId)
  const guide = useGuide(userId)

  const [guest, setGuest] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [confirmingLogout, setConfirmingLogout] = useState(false)
  const [chatActive, setChatActive] = useState(false)

  const [discreet, setDiscreet] = useState(wasDiscreet)
  const [showPrototype, setShowPrototype] = useState(needsAcknowledgement)
  const [appStarted, setAppStarted] = useState(() => !wasDiscreet())

  const navigation = useAppNavigation(currentUser, discreet, guide.completeGuideStep)

  function leaveGuestMode(mode) {
    setAuthMode(mode)
    setGuest(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  async function handleAuthSuccess(user) {
    setGuest(false)
    setAuthMode('login')
    navigation.returnHome()
    await startSession(user)
  }

  function showSignedOut() {
    clearSession()
    setChatActive(false)
    navigation.resetNavigation()
  }

  function handleAccountDeleted() {
    removeAccountEntries(userId)
    showSignedOut()
  }

  async function handleLogout() {
    if (!(await requestLogout())) return
    showSignedOut()
    setConfirmingLogout(false)
  }

  function openDiscreetMode() {
    stopAlertSound()
    rememberDiscreet(true)
    setDiscreet(true)
  }

  function closeDiscreetMode() {
    rememberDiscreet(false)
    setDiscreet(false)
    setAppStarted(true)
    navigation.returnToSupport()
  }

  function acknowledgePrototype() {
    try {
      localStorage.setItem(PROTOTYPE_STORAGE_KEY, 'true')
    } catch {
      // Continue for this session when storage is unavailable.
    }
    setShowPrototype(false)
  }

  const disclaimer = showPrototype && !discreet && (
    <PrototypeDialog theme={theme} onContinue={acknowledgePrototype} />
  )

  const logoutDialog = confirmingLogout && (
    <ConfirmDialog
      title="Do you want to sign out?"
      text={chatActive ? 'Your open support chat will end.' : 'You will need your email and password to come back.'}
      confirmLabel={logoutLoading ? 'Signing out...' : 'Yes, sign out'}
      cancelLabel="No, stay"
      busy={logoutLoading}
      error={authError}
      onConfirm={handleLogout}
      onCancel={() => {
        setAuthError('')
        setConfirmingLogout(false)
      }}
    />
  )

  // Every screen goes through here, so Discreet Mode stays until the user leaves it.
  // That includes loading, an expired session and the sign-in page.
  function renderScreen(screen) {
    return (
      <>
        {disclaimer}
        {discreet && <DiscreetPage theme={theme} onExit={closeDiscreetMode} />}
        {appStarted && <div hidden={discreet}>{screen}</div>}
      </>
    )
  }

  if (authLoading) {
    return renderScreen(
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-brand">Alertly<span>.</span></div>
          <p>Checking your session...</p>
        </section>
      </main>,
    )
  }

  if (!currentUser && guest) {
    return renderScreen(
      <GuestApp
        theme={theme}
        textSize={textSize}
        onSignIn={() => leaveGuestMode('login')}
        onRegister={() => leaveGuestMode('register')}
      />,
    )
  }

  if (!currentUser) {
    return renderScreen(
      <AuthScreens
        initialMode={authMode}
        error={authError}
        onClearError={() => setAuthError('')}
        onSuccess={handleAuthSuccess}
        onContinueAsGuest={() => setGuest(true)}
      />,
    )
  }

  if (currentUser.role === 'admin') {
    return renderScreen(
      <>
        {logoutDialog}
        <Suspense fallback={<main className="admin-dashboard">Loading admin dashboard...</main>}>
          <AdminDashboard user={currentUser} onLogout={() => setConfirmingLogout(true)} />
        </Suspense>
      </>,
    )
  }

  return renderScreen(
    <AuthenticatedApp
      session={session}
      preferences={preferences}
      contact={contact}
      guide={guide}
      navigation={navigation}
      logoutDialog={logoutDialog}
      onSignOut={() => setConfirmingLogout(true)}
      onAccountDeleted={handleAccountDeleted}
      chatActive={chatActive}
      setChatActive={setChatActive}
      discreet={discreet}
      onHide={openDiscreetMode}
      showPrototype={showPrototype}
      onOpenPrototype={() => setShowPrototype(true)}
    />,
  )
}
