import { useCallback, useEffect, useState } from 'react'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import MapView from './features/map/MapView.jsx'
import ProfileDetails from './features/map/ProfileDetails.jsx'
import { demoProfiles } from './features/map/demoProfiles.js'
import { DEMO_ROUTE } from './features/map/demoRoute.js'
import { distanceInMeters } from './features/map/distance.js'
import SafetyPanel from './features/safety/SafetyPanel.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import ResourcesPage from './features/resources/ResourcesPage.jsx'
import './styles/map.css'

const THEME_STORAGE_KEY = 'alertly.theme'
const PAGES = ['Map', 'Alerts', 'Resources', 'Settings']
const LAST_DEMO_STEP = DEMO_ROUTE.length - 1
const DEMO_STEP_MS = 100
const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]
const CONTACT_STORAGE_KEY = 'alertly.emergencyContact'
const RADIUS_STORAGE_KEY = 'alertly.alertRadius'
const ALERTS_STORAGE_KEY = 'alertly.proximityAlertsEnabled'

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
  const [demoStep, setDemoStep] = useState(0)
  const [isDemoPlaying, setIsDemoPlaying] = useState(false)
  const [proximityAlerts, setProximityAlerts] = useState([])
  const [alertHistory, setAlertHistory] = useState([])
  const [showDemoZones, setShowDemoZones] = useState(false)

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

  const search = query.trim().toLowerCase()
  const demoPosition = DEMO_ROUTE[demoStep]
  const hasProfileWithinRadius = demoProfiles.some(
  (profile) => distanceInMeters(demoPosition, profile.coordinates) <= alertRadius,
)
  const isDemoFinished = demoStep === LAST_DEMO_STEP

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
    if (contact) {
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact))
    } else {
      localStorage.removeItem(CONTACT_STORAGE_KEY)
    }

    setEmergencyContact(contact)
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

  function resetDemo() {
    setIsDemoPlaying(false)
    setDemoStep(0)
    setProximityAlerts([])
  }

  const advanceDemo = useCallback(() => {
    const nextStep = demoStep + 1
    const nextPosition = DEMO_ROUTE[nextStep]

    if (!nextPosition) {
      setIsDemoPlaying(false)
      return
    }

    if (alertsEnabled) {
      const nextAlerts = []

      for (const profile of demoProfiles) {
        const previousDistance = distanceInMeters(
          demoPosition,
          profile.coordinates,
        )
        const nextDistance = distanceInMeters(
          nextPosition,
          profile.coordinates,
        )

        if (previousDistance > alertRadius && nextDistance <= alertRadius) {
          nextAlerts.push({
            id: profile.id,
            distance: Math.round(nextDistance),
          })
        }
      }

      if (nextAlerts.length > 0) {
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
      }
    }

    setDemoStep(nextStep)

    if (nextStep === LAST_DEMO_STEP) {
      setIsDemoPlaying(false)
    }
  }, [demoStep, demoPosition, alertsEnabled, alertRadius])

  useEffect(() => {
    if (!isDemoPlaying) return

    const timer = window.setTimeout(advanceDemo, DEMO_STEP_MS)
    return () => window.clearTimeout(timer)
  }, [isDemoPlaying, advanceDemo])

  let demoButtonLabel = demoStep === 0 ? 'Start demo' : 'Resume'

  if (isDemoPlaying) {
    demoButtonLabel = 'Pause'
  } else if (isDemoFinished) {
    demoButtonLabel = 'Demo complete'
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
    <main className="alertly-page" data-theme={theme}>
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
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <SafetyPanel emergencyContact={emergencyContact} />
      </header>

      <div hidden={activePage !== 'Map'}>
        <div className="map-layout">
          <section aria-label="Sarajevo map">
            <div className="demo-toolbar">
              <div className="demo-toolbar__info">
                <strong>Demo mode</strong>

                <label htmlFor="alert-radius">
                  Alert radius{' '}
                  <select
                    id="alert-radius"
                    value={alertRadius}
                    onChange={changeAlertRadius}
                  >
                    {ALERT_RADIUS_OPTIONS.map((radius) => (
                      <option key={radius} value={radius}>
                        {radius} m
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="button"
                className="demo-toolbar__button"
                disabled={isDemoFinished}
                onClick={() => setIsDemoPlaying((playing) => !playing)}
              >
                {demoButtonLabel}
              </button>

              <button
                type="button"
                className="demo-toolbar__button"
                onClick={resetDemo}
              >
                Reset
              </button>

<div className="demo-legend">
  <span className="demo-legend__label">
    <span className="demo-legend__dot demo-legend__dot--location" aria-hidden="true" />
    Your demo location
  </span>

  <span className="demo-legend__label">
    <span className="demo-legend__dot demo-legend__dot--profile" aria-hidden="true" />
    Sexual offenders
  </span>

  <span
    className="demo-legend__status"
    data-within-radius={hasProfileWithinRadius}
    role="status"
  >
    {hasProfileWithinRadius ? 'Demo profile within radius' : 'No demo profiles within radius'}
  </span>
</div>

            </div>

            <div aria-live="polite">
              {proximityAlerts.length > 0 && (
                <div className="proximity-alert">
                  <strong>Demo proximity alert</strong>

                  {proximityAlerts.map((alert) => (
                    <p key={alert.id}>
                      Demo location {alert.id} entered your alert radius at{' '}
                      {alert.distance} m.
                    </p>
                  ))}

                  <button type="button" onClick={() => setProximityAlerts([])}>
                    Dismiss
                  </button>
                </div>
              )}
            </div>

<MapView
  theme={theme}
  profiles={visibleProfiles.map(({ profile }) => profile)}
  selectedProfile={selectedProfile}
  onSelectProfile={setSelectedProfileId}
  demoPosition={demoPosition}
  demoStep={demoStep}
  alertRadius={alertRadius}
  hasProfileWithinRadius={hasProfileWithinRadius}
  showDemoZones={showDemoZones}
/>
          </section>

          <aside className="profiles-panel" aria-labelledby="profiles-title">
            <div className="profiles-panel__header">
              <h2 id="profiles-title">Demo Profiles</h2>
              <span className="profiles-panel__count" aria-live="polite">
                {visibleProfiles.length}
                <span className="profiles-panel__sr-only"> profiles shown</span>
              </span>
            </div>

            <input
              className="profiles-panel__search"
              type="search"
              aria-label="Search by profile ID"
              placeholder="Search by profile ID"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            <label className="profiles-panel__radius-filter">
              <input
                type="checkbox"
                checked={onlyWithinRadius}
                onChange={(event) => setOnlyWithinRadius(event.target.checked)}
              />
              Within alert radius
            </label>

            <label className="profiles-panel__radius-filter">
  <input
    type="checkbox"
    checked={showDemoZones}
    onChange={(event) => setShowDemoZones(event.target.checked)}
  />
  Show potentially unsafe areas
</label>

            {visibleProfiles.length === 0 ? (
              <p className="profiles-panel__empty">
                {onlyWithinRadius
                  ? 'No matching profiles within the alert radius.'
                  : 'No profiles match your search.'}
              </p>
            ) : (
              <ul>
                {visibleProfiles.map(({ profile, distance }) => (
                  <li key={profile.id}>
                    <button
                      type="button"
                      aria-pressed={selectedProfile?.id === profile.id}
                      onClick={() => setSelectedProfileId(profile.id)}
                    >
                      <span className="profile-row__dot" aria-hidden="true" />
                      <strong>{profile.id}</strong>
                      <span className="profile-row__age">
                        {Math.round(distance)} m
                      </span>
                      <span className="profile-row__arrow" aria-hidden="true">
                        ›
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <ProfileDetails
              profile={selectedProfile}
              onClose={() => setSelectedProfileId(null)}
            />

            <p className="demo-data-note">
              Student prototype · Fictional data
            </p>
          </aside>
        </div>
      </div>

{activePage === 'Alerts' && (
  <AlertsHistory
    alerts={alertHistory}
    onViewProfile={viewAlertProfile}
    onClearHistory={() => setAlertHistory([])}
  />
)}

{activePage === 'Resources' && (
  <ResourcesPage onOpenSettings={() => setActivePage('Settings')} />
)}

      <div hidden={activePage !== 'Settings'}>
        <SettingsPage
          contact={emergencyContact}
          onSave={saveEmergencyContact}
          alertRadius={alertRadius}
          radiusOptions={ALERT_RADIUS_OPTIONS}
          onRadiusChange={changeAlertRadius}
          alertsEnabled={alertsEnabled}
          onAlertsEnabledChange={changeAlertsEnabled}
          theme={theme}
onThemeChange={changeTheme}
        />
      </div>
    </main>
  )
}