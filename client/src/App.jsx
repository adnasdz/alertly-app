import { useCallback, useEffect, useState } from 'react'
import { useDemoRoute } from './features/map/useDemoRoute.js'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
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
import { DiscreetPage } from './features/silent-support/discreet/DiscreetPage.jsx'
import {
  rememberDiscreet,
  wasDiscreet,
} from './features/silent-support/discreet/discreetStorage.js'
import './styles/map.css'

const THEME_STORAGE_KEY = 'alertly.theme'
const PAGES = ['Map', 'Alerts', 'Resources', 'Settings', 'Silent Support']
const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]
const CONTACT_STORAGE_KEY = 'alertly.emergencyContact'
const RADIUS_STORAGE_KEY = 'alertly.alertRadius'
const ALERTS_STORAGE_KEY = 'alertly.proximityAlertsEnabled'
const SUPPORT_LOCATION_STORAGE_KEY = 'alertly.supportLocationSharing'

export default function App() {
  const [activePage, setActivePage] = useState('Map')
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
  const [supportView, setSupportView] = useState('menu')
  const [discreet, setDiscreet] = useState(wasDiscreet)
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
    if (!discreet) playAlertSound()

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
  }, [alertsEnabled, alertRadius, discreet])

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

  function openPage(page) {
    if (page === 'Silent Support') setSupportView('menu')
    setActivePage(page)
  }

  function openDiscreetMode() {
    rememberDiscreet(true)
    setDiscreet(true)
  }

  function closeDiscreetMode() {
    rememberDiscreet(false)
    setDiscreet(false)
    setAppStarted(true)
    setSupportView('menu')
    setActivePage('Silent Support')
  }

  // The map has to measure itself again if it was resized or first drawn while hidden.
  useEffect(() => {
    if (activePage === 'Map' && !discreet) window.dispatchEvent(new Event('resize'))
  }, [activePage, discreet])

  function openSosLines() {
    setActivePage('Resources')
    setSosFocusRequest((request) => request + 1)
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
    setActivePage('Map')
  }


  function changeTheme(nextTheme) {
    setTheme(nextTheme)

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // The selected theme still applies for this session.
    }
  }

  const app = (
    <div className="alertly-page" data-theme={theme}>
      <header className="alertly-header alertly-header--capsule">
        <h1 className="alertly-wordmark">
          <svg className="alertly-mark" viewBox="0 0 64 64" aria-hidden="true">
            <use href="/alertly-sign.svg#alertly-mark" />
          </svg>

          <span className="alertly-wordmark__text">
            Alertly<span className="alertly-wordmark__dot">.</span>
          </span>
        </h1>

        <nav className="alertly-nav" aria-label="Main navigation">
          {PAGES.map((page) => (
            <button
              key={page}
              type="button"
              aria-pressed={activePage === page}
              onClick={() => openPage(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <SafetyPanel
          emergencyContact={emergencyContact}
          onOpenSettings={() => setActivePage('Settings')}
          onOpenSosLines={openSosLines}
        />
      </header>

      <div hidden={activePage !== 'Map'}>
        <MapPage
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

      <div hidden={activePage !== 'Silent Support'}>
        <SilentSupportPage
          view={supportView}
          onViewChange={setSupportView}
          visible={activePage === 'Silent Support' && !discreet}
          locationSharingEnabled={supportLocationSharing}
          onHide={openDiscreetMode}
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

  return (
    <>
      {discreet && <DiscreetPage theme={theme} onExit={closeDiscreetMode} />}
      {appStarted && <div hidden={discreet}>{app}</div>}
    </>
  )
}