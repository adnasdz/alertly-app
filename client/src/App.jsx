import { useCallback, useState } from 'react'
import AboutPage from './features/about/AboutPage.jsx'
import { useDemoRoute } from './features/map/useDemoRoute.js'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import EducationPage from './features/education/EducationPage.jsx'
import MapPage from './features/map/MapPage.jsx'
import { demoProfiles } from './features/map/data/demoProfiles.js'
import { distanceInMeters } from './features/map/distance.js'
import SafetyPanel from './features/safety/SafetyPanel.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import ResourcesPage from './features/resources/ResourcesPage.jsx'
import {
  playAlertSound,
  unlockAlertSound,
} from './features/alerts/alertSound.js'
import { findProfilesEnteringRadius } from './features/map/proximity.js'
import SilentSupportPage from './features/silent-support/SilentSupportPage.jsx'
import './styles/map.css'

const THEME_STORAGE_KEY = 'alertly.theme'
const PAGES = ['About', 'Map', 'Alerts', 'Resources', 'Education', 'Silent Support', 'Settings']
const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]
const CONTACT_STORAGE_KEY = 'alertly.emergencyContact'
const RADIUS_STORAGE_KEY = 'alertly.alertRadius'
const ALERTS_STORAGE_KEY = 'alertly.proximityAlertsEnabled'
const SUPPORT_LOCATION_STORAGE_KEY = 'alertly.supportLocationSharing'

export default function App() {
  const [activePage, setActivePage] = useState('About')
  const [hasOpenedMap, setHasOpenedMap] = useState(false)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })
  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const [onlyWithinRadius, setOnlyWithinRadius] = useState(false)
  const [proximityAlerts, setProximityAlerts] = useState([])
  const [alertHistory, setAlertHistory] = useState([])
  const [sosFocusRequest, setSosFocusRequest] = useState(0)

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

  const [emergencyContact, setEmergencyContact] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CONTACT_STORAGE_KEY))
    } catch {
      return null
    }
  })

  const [supportLocationSharing, setSupportLocationSharing] = useState(() => {
    try {
      return localStorage.getItem(SUPPORT_LOCATION_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const handleDemoStep = useCallback((previousPosition, nextPosition) => {
    if (!alertsEnabled) return

    const nextAlerts = findProfilesEnteringRadius(
      demoProfiles,
      previousPosition,
      nextPosition,
      alertRadius,
    )

    if (nextAlerts.length === 0) return
    playAlertSound()

    const createdAt = new Date().toISOString()

    setProximityAlerts(nextAlerts)
    setAlertHistory((previous) => [
      ...nextAlerts.map((alert, index) => ({
        ...alert,
        eventId: previous.length + index + 1,
        createdAt,
        radius: alertRadius,
      })),
      ...previous,
    ])
  }, [alertsEnabled, alertRadius])

  const {
    demoStep,
    demoPosition,
    isDemoFinished,
    demoButtonLabel,
    toggleDemo,
    resetRoute,
  } = useDemoRoute(handleDemoStep)

  function resetDemo() {
    resetRoute()
    setProximityAlerts([])
  }

  const search = query.trim().toLowerCase()
  const hasProfileWithinRadius = demoProfiles.some(
  (profile) => distanceInMeters(demoPosition, profile.coordinates) <= alertRadius,
)

  const visibleProfiles = demoProfiles
    .map((profile) => ({
      profile,
      distance: distanceInMeters(demoPosition, profile.coordinates),
    }))
    .filter(({ profile }) => profile.id.toLowerCase().includes(search))
    .filter(({ distance }) => !onlyWithinRadius || distance <= alertRadius)
    .sort((first, second) => first.distance - second.distance)

  const selectedProfile = visibleProfiles.find(
    ({ profile }) => profile.id === selectedProfileId,
  )?.profile

  function saveEmergencyContact(contact) {
    setEmergencyContact(contact)

    try {
      if (contact) {
        localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact))
      } else {
        localStorage.removeItem(CONTACT_STORAGE_KEY)
      }
    } catch {
      // The contact still applies for this session.
    }
  }

  function changeSupportLocationSharing(enabled) {
    setSupportLocationSharing(enabled)

    try {
      localStorage.setItem(SUPPORT_LOCATION_STORAGE_KEY, String(enabled))
    } catch {
      // The setting still applies for this session.
    }
  }

  function openSosLines() {
    navigate('Resources')
    setSosFocusRequest((request) => request + 1)
  }

  function navigate(page) {
    if (page === 'Map') setHasOpenedMap(true)
    setActivePage(page)
  }

  function changeAlertRadius(event) {
    const nextRadius = Number(event.target.value)
    setAlertRadius(nextRadius)
    setProximityAlerts([])

    try {
      localStorage.setItem(RADIUS_STORAGE_KEY, String(nextRadius))
    } catch {
      // The setting still applies for this session.
    }
  }

  function changeAlertsEnabled(enabled) {
    setAlertsEnabled(enabled)

    if (!enabled) {
      setProximityAlerts([])
    }

    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, String(enabled))
    } catch {
      // The setting still applies for this session.
    }
  }

  function viewAlertProfile(profileId) {
    setQuery('')
    setOnlyWithinRadius(false)
    setSelectedProfileId(profileId)
    navigate('Map')
  }


  function changeTheme(nextTheme) {
    setTheme(nextTheme)

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // The selected theme still applies for this session.
    }
  }

  return (
    <div className="alertly-page" data-theme={theme}>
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

        <nav className="alertly-nav" aria-label="Main navigation">
          {PAGES.map((page) => (
            <button
              key={page}
              type="button"
              aria-pressed={activePage === page}
              onClick={() => navigate(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <SafetyPanel
          emergencyContact={emergencyContact}
          onOpenSettings={() => navigate('Settings')}
          onOpenSosLines={openSosLines}
        />
      </header>

      {activePage === 'About' && (
        <AboutPage onOpenMap={() => navigate('Map')} onOpenEducation={() => navigate('Education')} />
      )}

      {hasOpenedMap && (
        <div hidden={activePage !== 'Map'}>
          <MapPage
            isVisible={activePage === 'Map'}
            theme={theme}
            alertRadius={alertRadius}
            radiusOptions={ALERT_RADIUS_OPTIONS}
            onRadiusChange={changeAlertRadius}
            isDemoFinished={isDemoFinished}
            onToggleDemo={async () => {
              await unlockAlertSound()
              toggleDemo()
            }}
            demoButtonLabel={demoButtonLabel}
            onResetDemo={resetDemo}
            hasProfileWithinRadius={hasProfileWithinRadius}
            proximityAlerts={proximityAlerts}
            onDismissAlerts={() => setProximityAlerts([])}
            visibleProfiles={visibleProfiles}
            selectedProfile={selectedProfile}
            setSelectedProfileId={setSelectedProfileId}
            demoPosition={demoPosition}
            demoStep={demoStep}
            query={query}
            setQuery={setQuery}
            onlyWithinRadius={onlyWithinRadius}
            setOnlyWithinRadius={setOnlyWithinRadius}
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
        <ResourcesPage sosFocusRequest={sosFocusRequest} />
      </div>

      {activePage === 'Education' && <EducationPage onOpenResources={() => navigate('Resources')} />}

      <div hidden={activePage !== 'Silent Support'}>
        <SilentSupportPage
          locationSharingEnabled={supportLocationSharing}
          onHide={() => navigate('Map')}
        />
      </div>

      <div hidden={activePage !== 'Settings'}>
        <SettingsPage
          contact={emergencyContact}
          onContactChange={saveEmergencyContact}
          supportLocationSharing={supportLocationSharing}
          onSupportLocationSharingChange={changeSupportLocationSharing}
          alertRadius={alertRadius}
          radiusOptions={ALERT_RADIUS_OPTIONS}
          onRadiusChange={changeAlertRadius}
          alertsEnabled={alertsEnabled}
          onAlertsEnabledChange={changeAlertsEnabled}
          theme={theme}
          onThemeChange={changeTheme}
        />
      </div>
    </div>
  )
}
