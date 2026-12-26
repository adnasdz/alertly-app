
import { useCallback, useEffect, useRef, useState } from 'react'
import AdminDashboard from './features/admin/AdminDashboard.jsx'
import AboutPage from './features/about/AboutPage.jsx'
import { useDemoRoute } from './features/map/useDemoRoute.js'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import EducationPage from './features/education/EducationPage.jsx'
import MapPage from './features/map/MapPage.jsx'
import JourneyCheckIn from './features/map/JourneyCheckIn.jsx'
import { distanceInMeters } from './features/map/distance.js'
import SafetyPanel from './features/safety/SafetyPanel.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import PrototypeDialog from './components/PrototypeDialog.jsx'
import ResourcesPage from './features/resources/ResourcesPage.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import RegisterPage from './features/auth/RegisterPage.jsx'
import {
  playAlertSound,
  prepareAlertSound,
  stopAlertSound,
} from './features/alerts/alertSound.js'
import SilentSupportPage from './features/silent-support/SilentSupportPage.jsx'
import { DiscreetPage } from './features/silent-support/discreet/DiscreetPage.jsx'
import {
  rememberDiscreet,
  wasDiscreet,
} from './features/silent-support/discreet/discreetStorage.js'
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

const mobileLayout = window.matchMedia('(width <= 768px)')
const THEME_STORAGE_KEY = 'alertly.theme'
const TEXT_SIZE_KEY = 'alertly.textSize'
const PAGES = ['About', 'Map', 'Alerts', 'Resources', 'Education', 'Silent Support', 'Settings']
const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]
const CONTACT_STORAGE_KEY = 'alertly.emergencyContact'
const contactKey = (id) => `${CONTACT_STORAGE_KEY}:${id}`
const RADIUS_STORAGE_KEY = 'alertly.alertRadius'
const ALERTS_STORAGE_KEY = 'alertly.proximityAlertsEnabled'

function hasValidCoordinates(profile) {
  return (
    Array.isArray(profile.coordinates) &&
    profile.coordinates.length === 2 &&
    profile.coordinates.every(Number.isFinite)
  )
}

export default function App() {
  const menuRef = useRef(null)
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

  const [currentUser, setAuthenticatedUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  const [profiles, setProfiles] = useState([])
  const [profilesLoading, setProfilesLoading] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [logoutLoading, setLogoutLoading] = useState(false)

  const [activePage, setActivePage] = useState('About')
  const [textSize, setTextSize] = useState(() => {
    try {
      const saved = localStorage.getItem(TEXT_SIZE_KEY)
      return ['small', 'large'].includes(saved) ? saved : 'default'
    } catch {
      return 'default'
    }
  })
  const [mapTool, setMapTool] = useState(null)
  const [hasOpenedMap, setHasOpenedMap] = useState(false)

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const proximityTracker = useRef(null)
  const [alertHistory, setAlertHistory] = useState([])
  const [sosFocusRequest, setSosFocusRequest] = useState(0)
  const [supportView, setSupportView] = useState('menu')
  const [discreet, setDiscreet] = useState(wasDiscreet)
  const [showPrototype, setShowPrototype] = useState(needsAcknowledgement)
  const [appStarted, setAppStarted] = useState(() => !wasDiscreet())

  const [alertRadius, setAlertRadius] = useState(() => {
    try {
      const savedRadius = Number(localStorage.getItem(RADIUS_STORAGE_KEY))
      return ALERT_RADIUS_OPTIONS.includes(savedRadius) ? savedRadius : 250
    } catch {
      return 250
    }
  })

  const [alertsEnabled, setAlertsEnabled] = useState(() => {
    try {
      return localStorage.getItem(ALERTS_STORAGE_KEY) !== 'false'
    } catch {
      return true
    }
  })

  const [emergencyContact, setEmergencyContact] = useState(null)

  useEffect(() => {
    try {
      // The old shared entry has no verifiable owner.
      localStorage.removeItem(CONTACT_STORAGE_KEY)
    } catch {
      // Storage may be disabled.
    }
  }, [])

  function setCurrentUser(user) {
    let contact = null
    if (user?.id != null) {
      try {
        contact = JSON.parse(localStorage.getItem(contactKey(user.id)))
      } catch {
        // Missing or unreadable contacts start empty.
      }
    }
    setEmergencyContact(contact)
    setAuthenticatedUser(user)
  }

  const loadProfiles = useCallback(async () => {
    setProfilesLoading(true)
    setProfileError('')

    try {
      const response = await fetch('/api/profiles', {
        credentials: 'include',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Could not load profiles.')
      }

      setProfiles(Array.isArray(data.profiles) ? data.profiles : [])
    } catch (error) {
      setProfiles([])
      setProfileError(error.message || 'Unable to load profiles.')
    } finally {
      setProfilesLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
        })

        if (response.status === 401) {
          if (!cancelled) setCurrentUser(null)
          return
        }

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || data.message || 'Could not verify your session.')
        }

        if (cancelled) return

        setCurrentUser(data.user)

        const profilesResponse = await fetch('/api/profiles', {
          credentials: 'include',
        })

        const profilesData = await profilesResponse.json()

        if (!profilesResponse.ok) {
          throw new Error(
            profilesData.error || profilesData.message || 'Could not load profiles.',
          )
        }

        if (!cancelled) {
          setProfiles(
            Array.isArray(profilesData.profiles) ? profilesData.profiles : [],
          )
        }
      } catch (error) {
        if (!cancelled) {
          setAuthError(error.message || 'Unable to connect to the server.')
          setCurrentUser(null)
          setProfiles([])
        }
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    }

    checkSession()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleAuthSuccess(user) {
    setCurrentUser(user)
    setAuthError('')
    setAuthMode('login')
    setActivePage('About')
    await loadProfiles()
  }

  async function handleLogout() {
    if (logoutLoading) return

    setLogoutLoading(true)
    setAuthError('')

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Logout failed.')
      }

      setCurrentUser(null)
      setProfiles([])
      setSelectedProfileId(null)
      setAlertHistory([])
      setAuthMode('login')
      setActivePage('About')
      stopAlertSound()
      resetRoute()
    } catch (error) {
      setAuthError(error.message || 'Unable to log out.')
    } finally {
      setLogoutLoading(false)
    }
  }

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

  const profilesWithCoordinates = profiles.filter(hasValidCoordinates)

  const hasProfileWithinRadius = profilesWithCoordinates.some(
    (profile) => distanceInMeters(demoPosition, profile.coordinates) <= alertRadius,
  )

  const currentProximity = profilesWithCoordinates
    .map((profile) => ({
      id: profile.id,
      distance: Math.round(distanceInMeters(demoPosition, profile.coordinates)),
    }))
    .filter(({ distance }) => distance <= alertRadius)

  useEffect(() => {
    const nearbyIds = new Set(currentProximity.map(({ id }) => id))
    const previous = proximityTracker.current
    const demoActive = isPlaying || demoStep > 0
    const justStarted = isPlaying && demoStep === 0 && !previous?.isPlaying
    const justEnabled = alertsEnabled && previous && !previous.alertsEnabled

    if (demoActive && alertsEnabled) {
      const entered = currentProximity.filter(({ id }) =>
        justStarted || justEnabled || !previous?.nearbyIds.has(id),
      )

      if (entered.length > 0) {
        if (!discreet && activePage === 'Map') playAlertSound()

        const createdAt = new Date().toISOString()
        setAlertHistory((history) => [
          ...entered.map((alert, index) => ({
            ...alert,
            eventId: history.length + index + 1,
            createdAt,
            radius: alertRadius,
          })),
          ...history,
        ])
      }
    }

    proximityTracker.current = { nearbyIds, alertsEnabled, isPlaying }
  }, [activePage, alertRadius, alertsEnabled, currentProximity, demoStep, discreet, isPlaying])

  const visibleProfiles = profilesWithCoordinates
    .map((profile) => ({
      profile,
      distance: distanceInMeters(demoPosition, profile.coordinates),
    }))
    .sort((first, second) => first.distance - second.distance)

  const selectedProfile = visibleProfiles.find(
    ({ profile }) => profile.id === selectedProfileId,
  )?.profile

  function saveEmergencyContact(contact) {
    if (currentUser?.id == null) return
    const key = contactKey(currentUser.id)
    setEmergencyContact(contact)

    try {
      if (contact) {
        localStorage.setItem(key, JSON.stringify(contact))
      } else {
        localStorage.removeItem(key)
      }
    } catch {
      // The contact still applies for this session.
    }
  }

  function openSosLines() {
    navigate('Resources')
    setSosFocusRequest((request) => request + 1)
  }

  function navigate(page, tool = null) {
    setMapTool(tool)
    if (page === 'Map') setHasOpenedMap(true)
    if (page !== 'Map' && isPlaying) {
      pauseDemo()
      stopAlertSound()
    }
    if (page === 'Silent Support') setSupportView('menu')
    setActivePage(page)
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

  function changeAlertRadius(event) {
    const nextRadius = Number(event.target.value)
    setAlertRadius(nextRadius)

    try {
      localStorage.setItem(RADIUS_STORAGE_KEY, String(nextRadius))
    } catch {
      // The setting still applies for this session.
    }
  }

  function changeAlertsEnabled(enabled) {
    setAlertsEnabled(enabled)

    if (!enabled) {
      stopAlertSound()
    }

    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, String(enabled))
    } catch {
      // The setting still applies for this session.
    }
  }

  function viewAlertProfile(profileId) {
    setSelectedProfileId(profileId)
    navigate('Map')
  }

  function changeTextSize(size) {
    setTextSize(size)
    try {
      localStorage.setItem(TEXT_SIZE_KEY, size)
    } catch {
      // Use the selection for this session when storage is unavailable.
    }
  }

  function changeTheme(nextTheme) {
    setTheme(nextTheme)

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // The selected theme still applies for this session.
    }
  }

  function acknowledgePrototype() {
    try {
      localStorage.setItem(PROTOTYPE_STORAGE_KEY, 'true')
    } catch {
      // Continue for this session when storage is unavailable.
    }
    setShowPrototype(false)
  }

  const hidingApp = discreet && (authLoading || (currentUser && currentUser.role !== 'admin'))
  const disclaimer = showPrototype && !hidingApp && (
    <PrototypeDialog theme={theme} onContinue={acknowledgePrototype} />
  )

  if (authLoading) {
    return (
      <>
        {disclaimer}
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-brand">Alertly<span>.</span></div>
            <p>Checking your session...</p>
          </section>
        </main>
      </>
    )
  }
  if (!currentUser) {
    return (
      <>
        {disclaimer}
        {authError && (
          <p className="auth-error" role="alert">
            {authError}
          </p>
        )}

        {authMode === 'login' ? (
          <LoginPage
            onLoginSuccess={handleAuthSuccess}
            onShowRegister={() => {
              setAuthError('')
              setAuthMode('register')
            }}
          />
        ) : (
          <RegisterPage
            onRegisterSuccess={handleAuthSuccess}
            onShowLogin={() => {
              setAuthError('')
              setAuthMode('login')
            }}
          />
        )}
      </>
    )
  }

  if (currentUser.role === 'admin') {
    return (
      <>
        {disclaimer}
        <AdminDashboard user={currentUser} onLogout={handleLogout} />
      </>
    )
  }

  const navigation = (
    <nav className={mobile ? 'mobile-nav' : 'alertly-nav'} aria-label="Main navigation">
      {PAGES.map((page) => (
        <button
          key={page}
          type="button"
          aria-label={page}
          aria-pressed={activePage === page}
          onClick={() => {
            menuRef.current?.hidePopover()
            navigate(page)
          }}
        >
          <span className="alertly-nav__label">{page}</span>
        </button>
      ))}
    </nav>
  )
  const account = (
    <div className="alertly-header__account">
      <span>{currentUser.name || currentUser.email}</span>
      <button
        className="alertly-header__logout"
        type="button"
        onClick={handleLogout}
        disabled={logoutLoading}
      >
        {logoutLoading ? 'Signing out...' : 'Sign out'}
      </button>
    </div>
  )

  const app = (
    <div className="alertly-page" data-theme={theme} data-text-size={textSize}>
      <header className="alertly-header alertly-header--capsule">
        <button
          className="alertly-wordmark"
          type="button"
          aria-label="Alertly home"
          onClick={() => navigate('About')}
        >
          <svg className="alertly-mark" viewBox="0 0 64 64" aria-hidden="true">
            <use href="/alertly-sign.svg#alertly-mark" />
          </svg>

          <span className="alertly-wordmark__text">
            Alertly<span className="alertly-wordmark__dot">.</span>
          </span>
        </button>

        {!mobile && navigation}

        <div className="alertly-header__actions">
          {!mobile && account}
          <SafetyPanel
            triggerRef={safetyTrigger}
            emergencyContact={emergencyContact}
            onOpenSettings={() => navigate('Settings')}
            onOpenSosLines={openSosLines}
            onOpenSupport={() => navigate('Silent Support')}
          />
          {mobile && (
            <>
              <button type="button" className="mobile-menu-toggle" popoverTarget="mobile-menu" aria-label="Navigation menu">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              <div id="mobile-menu" ref={menuRef} popover="auto">
                {navigation}
                {account}
              </div>
            </>
          )}
        </div>
      </header>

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
            onRadiusChange={changeAlertRadius}
            isDemoFinished={isDemoFinished}
            onToggleDemo={() => {
              if (isPlaying) stopAlertSound()
              else prepareAlertSound()
              toggleDemo()
            }}
            demoButtonLabel={demoButtonLabel}
            demoRoute={demoRoute}
            demoRouteStatus={demoRouteStatus}
            demoRouteMessage={demoRouteMessage}
            onRetryDemoRoute={reloadDemoRoute}
            onResetDemo={resetDemo}
            hasProfileWithinRadius={hasProfileWithinRadius}
            currentProximity={currentProximity}
            alertsEnabled={alertsEnabled}
            profilesStatus={profilesLoading ? 'loading' : profileError ? 'error' : 'ready'}
            onRetryProfiles={loadProfiles}
            visibleProfiles={visibleProfiles}
            profiles={profiles}
            selectedProfile={selectedProfile}
            setSelectedProfileId={setSelectedProfileId}
            demoPosition={demoPosition}
            demoStep={demoStep}
          />
        </div>
      )}

      {activePage === 'Alerts' && (
        <AlertsHistory
          alerts={alertHistory}
          onViewProfile={viewAlertProfile}
          onClearHistory={() => setAlertHistory([])}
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
          discreet={discreet}
        />
      </div>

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
          onRadiusChange={changeAlertRadius}
          alertsEnabled={alertsEnabled}
          onAlertsEnabledChange={changeAlertsEnabled}
          theme={theme}
          onThemeChange={changeTheme}
          onOpenPrototype={() => setShowPrototype(true)}
        />
      </div>
    </div>
  )

  return (
    <>
      {disclaimer}
      {discreet && <DiscreetPage theme={theme} onExit={closeDiscreetMode} />}
      {appStarted && <div hidden={discreet}>{app}</div>}
    </>
  )
}
