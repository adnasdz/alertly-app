
import { useEffect, useRef, useState } from 'react'
import AppHeader from './components/AppHeader.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import PrototypeDialog from './components/PrototypeDialog.jsx'
import { Button } from './components/ui/Button.jsx'
import AboutPage from './features/about/AboutPage.jsx'
import AdminDashboard from './features/admin/AdminDashboard.jsx'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import { prepareAlertSound, stopAlertSound } from './features/alerts/alertSound.js'
import { useProximityAlerts } from './features/alerts/useProximityAlerts.js'
import ForgotPasswordPage from './features/auth/ForgotPasswordPage.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import RegisterPage from './features/auth/RegisterPage.jsx'
import { useSession } from './features/auth/useSession.js'
import EducationPage from './features/education/EducationPage.jsx'
import GuestApp from './features/guest/GuestApp.jsx'
import GuidedDemo from './features/guide/GuidedDemo.jsx'
import { useGuide } from './features/guide/useGuide.js'
import JourneyCheckIn from './features/map/JourneyCheckIn.jsx'
import MapPage from './features/map/MapPage.jsx'
import { useDemoRoute } from './features/map/useDemoRoute.js'
import PrivacyPage from './features/privacy/PrivacyPage.jsx'
import ResourcesPage from './features/resources/ResourcesPage.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import { useEmergencyContact } from './features/settings/useEmergencyContact.js'
import { ALERT_RADIUS_OPTIONS, usePreferences } from './features/settings/usePreferences.js'
import { SilentSupportPage } from './features/silent-support/SilentSupportPage.jsx'
import { DiscreetPage } from './features/silent-support/discreet/DiscreetPage.jsx'
import {
  rememberDiscreet,
  wasDiscreet,
} from './features/silent-support/discreet/discreetStorage.js'
import { trackEvent } from './analytics.js'
import { removeAccountEntries } from './storageKeys.js'
import { rememberPage, usePageHistory } from './usePageHistory.js'
import './styles/map.css'
import './styles/motion.css'

const PROTOTYPE_STORAGE_KEY = 'alertly.prototypeAcknowledged.v1'

function needsAcknowledgement() {
  try {
    return localStorage.getItem(PROTOTYPE_STORAGE_KEY) !== 'true'
  } catch {
    return true
  }
}

const HOME_PAGE = 'About'
const PAGES = [HOME_PAGE, 'Map', 'Alerts', 'Resources', 'Education', 'Silent Support', 'Settings']
const mobileLayout = window.matchMedia('(width <= 768px)')
export default function App() {
  const checkInDialog = useRef(null)
  const safetyTrigger = useRef(null)
  const [mapLegend, setMapLegend] = useState(null)
  const [mobile, setMobile] = useState(mobileLayout.matches)

  useEffect(() => {
    function updateLayout() {
      setMobile(mobileLayout.matches)
    }
    mobileLayout.addEventListener('change', updateLayout)
    return () => mobileLayout.removeEventListener('change', updateLayout)
  }, [])

  const {
    currentUser, authLoading, authError, setAuthError, startSession, clearSession,
    requestLogout, logoutLoading, profiles, profilesLoading, profileError, loadProfiles,
  } = useSession()
  const userId = currentUser?.id ?? null
  const {
    theme, changeTheme, textSize, changeTextSize, alertRadius, changeAlertRadius,
    alertsEnabled, changeAlertsEnabled, soundEnabled, changeSoundEnabled,
  } = usePreferences()
  const [emergencyContact, saveEmergencyContact] = useEmergencyContact(userId)
  const { guideStep, completeGuideStep, closeGuide, replayGuide } = useGuide(userId)

  const [authMode, setAuthMode] = useState('login')
  const [guest, setGuest] = useState(false)
  const [confirmingLogout, setConfirmingLogout] = useState(false)
  const [chatActive, setChatActive] = useState(false)

  const [activePage, setActivePage] = useState(HOME_PAGE)
  const [mapTool, setMapTool] = useState(null)
  const [hasOpenedMap, setHasOpenedMap] = useState(false)
  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const [sosFocusRequest, setSosFocusRequest] = useState(0)
  const [supportView, setSupportView] = useState('menu')
  const [discreet, setDiscreet] = useState(wasDiscreet)
  const [showPrototype, setShowPrototype] = useState(needsAcknowledgement)
  const [appStarted, setAppStarted] = useState(() => !wasDiscreet())

  const {
    demoRoute,
    routeStatus: demoRouteStatus,
    routeMessage: demoRouteMessage,
    reloadDemoRoute,
    demoStep,
    demoPosition,
    isDemoFinished,
    isPlaying,
    demoButtonLabel,
    toggleDemo,
    pauseDemo,
    resetRoute,
  } = useDemoRoute(hasOpenedMap)

  useEffect(() => {
    if ((activePage !== 'Map' || discreet) && isPlaying) {
      pauseDemo()
      stopAlertSound()
    }
  }, [activePage, discreet, isPlaying, pauseDemo])

  function resetDemo() {
    stopAlertSound()
    resetRoute()
  }

  const { visibleProfiles, currentProximity, alertHistory, clearAlerts } = useProximityAlerts({
    profiles,
    position: demoPosition,
    demoStep,
    isPlaying,
    alertRadius,
    alertsEnabled,
    audible: soundEnabled && !discreet && activePage === 'Map',
  })

  const selectedProfile = visibleProfiles.find(
    ({ profile }) => profile.id === selectedProfileId,
  )?.profile

  async function handleAuthSuccess(user) {
    setGuest(false)
    setAuthMode('login')
    setActivePage(HOME_PAGE)
    await startSession(user)
  }

  function showSignedOut() {
    clearSession()
    setSelectedProfileId(null)
    clearAlerts()
    setChatActive(false)
    setAuthMode('login')
    setActivePage(HOME_PAGE)
    setHasOpenedMap(false)
    resetDemo()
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

  function openSosLines() {
    navigate('Resources')
    setSosFocusRequest((request) => request + 1)
  }

  function showPage(page, tool = null) {
    setMapTool(tool)
    if (page === 'Map') {
      setHasOpenedMap(true)
      if (activePage !== 'Map') trackEvent('map_opened')
    }
    if (page !== 'Map' && isPlaying) {
      pauseDemo()
      stopAlertSound()
    }
    if (page === 'Silent Support') {
      setSupportView('menu')
      completeGuideStep('support')
    }
    setActivePage(page)
  }

  function navigate(page, tool) {
    if (page !== activePage) rememberPage(page)
    showPage(page, tool)
  }

  usePageHistory(HOME_PAGE, (page) => {
    if (!currentUser || currentUser.role === 'admin') return
    showPage(PAGES.includes(page) || page === 'Privacy' ? page : HOME_PAGE)
  })

  function selectProfile(profileId, source = 'map') {
    setSelectedProfileId(profileId)
    if (!profileId) return
    trackEvent('profile_view', { profile_id: profileId, source })
    completeGuideStep('alert')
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
    setActivePage('Silent Support')
  }

  function selectAlertRadius(event) {
    changeAlertRadius(Number(event.target.value))
    completeGuideStep('radius')
  }

  function viewAlert(alert) {
    trackEvent('alert_view', { profile_id: alert.id, alert_id: alert.eventId })
    selectProfile(alert.id, 'alert')
    navigate('Map')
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
        discreet={discreet}
        onHide={openDiscreetMode}
        onSignIn={() => setGuest(false)}
      />,
    )
  }

  if (!currentUser) {
    return renderScreen(
      <>
        {authError && (
          <p className="auth-error" role="alert">
            {authError}
          </p>
        )}

        {authMode === 'login' && (
          <LoginPage
            onLoginSuccess={handleAuthSuccess}
            onShowRegister={() => {
              setAuthError('')
              setAuthMode('register')
            }}
            onShowReset={() => {
              setAuthError('')
              setAuthMode('reset')
            }}
            onContinueAsGuest={() => setGuest(true)}
          />
        )}

        {authMode === 'reset' && (
          <ForgotPasswordPage
            onResetSuccess={handleAuthSuccess}
            onShowLogin={() => setAuthMode('login')}
          />
        )}

        {authMode === 'register' && (
          <RegisterPage
            onRegisterSuccess={handleAuthSuccess}
            onShowLogin={() => {
              setAuthError('')
              setAuthMode('login')
            }}
            onContinueAsGuest={() => setGuest(true)}
          />
        )}
      </>,
    )
  }

  if (currentUser.role === 'admin') {
    return renderScreen(
      <>
        {logoutDialog}
        <AdminDashboard user={currentUser} onLogout={() => setConfirmingLogout(true)} />
      </>,
    )
  }

  const app = (
    <div className="alertly-page" data-theme={theme} data-text-size={textSize}>
      <AppHeader
        pages={PAGES}
        user={currentUser}
        mobile={mobile}
        activePage={activePage}
        onNavigate={navigate}
        onSignOut={() => setConfirmingLogout(true)}
        safetyTrigger={safetyTrigger}
        emergencyContact={emergencyContact}
        onOpenSosLines={openSosLines}
      />

      {logoutDialog}

      {guideStep !== null && !showPrototype && (
        <GuidedDemo
          step={guideStep}
          page={activePage}
          mobile={mobile}
          alertRadius={alertRadius}
          hasAlerts={alertHistory.length > 0}
          routeFinished={isDemoFinished}
          onNavigate={navigate}
          onKeepRadius={() => completeGuideStep('radius')}
          onClose={closeGuide}
        />
      )}

      {chatActive && activePage !== 'Silent Support' && (
        <Button className="chat-return" icon="message" onClick={() => {
          navigate('Silent Support')
          setSupportView('human')
        }}>
          Return to your open chat
        </Button>
      )}

      {profileError && (
        <p className="profile-load-error" role="alert">
          {profileError}
        </p>
      )}

      {activePage === 'Map' && profilesLoading && (
        <p role="status">Loading profiles...</p>
      )}

      {activePage === 'Map' && !profilesLoading && !profileError && profiles.length === 0 && (
        <p role="status">
          No profiles are currently available.
        </p>
      )}

      {activePage === 'About' && (
        <AboutPage onNavigate={(page, tool) => {
          navigate(page, tool)
          window.scrollTo({ top: 0, behavior: 'instant' })
        }} />
      )}

      <JourneyCheckIn
        key={currentUser.id}
        dialog={checkInDialog}
        discreet={discreet}
        legend={activePage === 'Map' ? mapLegend : null}
        onHelp={() => safetyTrigger.current.open()}
      />
      {hasOpenedMap && (
        <div hidden={activePage !== 'Map'}>
          <MapPage
            initialTool={mapTool}
            onCheckIn={() => checkInDialog.current.showModal()}
            legendRef={setMapLegend}
            mobile={mobile}
            isVisible={activePage === 'Map'}
            theme={theme}
            alertRadius={alertRadius}
            radiusOptions={ALERT_RADIUS_OPTIONS}
            onRadiusChange={selectAlertRadius}
            isDemoFinished={isDemoFinished}
            onToggleDemo={() => {
              if (isPlaying) stopAlertSound()
              else {
                if (soundEnabled) prepareAlertSound()
                completeGuideStep('start')
              }
              toggleDemo()
            }}
            demoButtonLabel={demoButtonLabel}
            demoRoute={demoRoute}
            demoRouteStatus={demoRouteStatus}
            demoRouteMessage={demoRouteMessage}
            onRetryDemoRoute={reloadDemoRoute}
            onResetDemo={resetDemo}
            hasProfileWithinRadius={currentProximity.length > 0}
            currentProximity={currentProximity}
            alertsEnabled={alertsEnabled}
            profilesStatus={profilesLoading ? 'loading' : profileError ? 'error' : 'ready'}
            onRetryProfiles={loadProfiles}
            visibleProfiles={visibleProfiles}
            profiles={profiles}
            selectedProfile={selectedProfile}
            setSelectedProfileId={selectProfile}
            demoPosition={demoPosition}
            demoStep={demoStep}
          />
        </div>
      )}

      {activePage === 'Alerts' && (
        <AlertsHistory
          alerts={alertHistory}
          onViewAlert={viewAlert}
          alertsEnabled={alertsEnabled}
          onNavigate={navigate}
          onClearHistory={clearAlerts}
        />
      )}

      <div hidden={activePage !== 'Resources'}>
        <ResourcesPage sosFocusRequest={sosFocusRequest} visible={activePage === 'Resources'} />
      </div>

      {activePage === 'Education' && (
        <EducationPage userId={currentUser.id} onOpenResources={() => navigate('Resources')} />
      )}

      <div hidden={activePage !== 'Silent Support'}>
        <SilentSupportPage
          view={supportView}
          onViewChange={setSupportView}
          visible={activePage === 'Silent Support' && !discreet}
          onHide={openDiscreetMode}
          onOpenSosLines={openSosLines}
          onChatActiveChange={setChatActive}
          discreet={discreet}
        />
      </div>

      {activePage === 'Privacy' && <PrivacyPage />}

      <div hidden={activePage !== 'Settings'}>
        <SettingsPage
          key={currentUser.id}
          visible={activePage === 'Settings' && !showPrototype && !discreet}
          textSize={textSize}
          onTextSizeChange={changeTextSize}
          contact={emergencyContact}
          onContactChange={saveEmergencyContact}
          alertRadius={alertRadius}
          radiusOptions={ALERT_RADIUS_OPTIONS}
          onRadiusChange={selectAlertRadius}
          alertsEnabled={alertsEnabled}
          onAlertsEnabledChange={changeAlertsEnabled}
          soundEnabled={soundEnabled}
          onSoundEnabledChange={changeSoundEnabled}
          theme={theme}
          onThemeChange={changeTheme}
          onOpenPrototype={() => setShowPrototype(true)}
          onOpenPrivacy={() => {
            navigate('Privacy')
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
          onAccountDeleted={handleAccountDeleted}
          onReplayGuide={() => {
            replayGuide()
            navigate('Map')
          }}
        />
      </div>
    </div>
  )

  return renderScreen(app)
}
