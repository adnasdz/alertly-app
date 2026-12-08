import { useState } from 'react'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import MapView from './features/map/MapView.jsx'
import ProfileDetails from './features/map/ProfileDetails.jsx'
import { demoProfiles } from './features/map/demoProfiles.js'
import { distanceInMeters } from './features/map/distance.js'
import SafetyPanel from './features/safety/SafetyPanel.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import './styles/map.css'

const PAGES = ['Map', 'Alerts', 'Resources', 'Settings']
const DEMO_START = [43.8450, 18.4115]
const DEMO_NEAR_PROFILE = [43.8556, 18.4131]
const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]
const CONTACT_STORAGE_KEY = 'alertly.emergencyContact'

export default function App() {
  const [activePage, setActivePage] = useState('Map')
  const [query, setQuery] = useState('')
  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const [isNearProfile, setIsNearProfile] = useState(false)
  const [alertRadius, setAlertRadius] = useState(250)
  const [proximityAlerts, setProximityAlerts] = useState([])
  const [alertHistory, setAlertHistory] = useState([])
  const [emergencyContact, setEmergencyContact] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CONTACT_STORAGE_KEY))
    } catch {
      return null
    }
  })

  const search = query.trim().toLowerCase()
  const demoPosition = isNearProfile ? DEMO_NEAR_PROFILE : DEMO_START

  const visibleProfiles = demoProfiles.filter((profile) =>
    profile.id.toLowerCase().includes(search),
  )

  const selectedProfile = visibleProfiles.find(
    (profile) => profile.id === selectedProfileId,
  )

  function saveEmergencyContact(contact) {
    if (contact) {
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact))
    } else {
      localStorage.removeItem(CONTACT_STORAGE_KEY)
    }

    setEmergencyContact(contact)
  }

  function changeAlertRadius(event) {
    setAlertRadius(Number(event.target.value))
    setProximityAlerts([])
  }

  function moveDemoPosition() {
    const nextPosition = isNearProfile ? DEMO_START : DEMO_NEAR_PROFILE
    const nextAlerts = []

    for (const profile of demoProfiles) {
      const previousDistance = distanceInMeters(demoPosition, profile.coordinates)
      const nextDistance = distanceInMeters(nextPosition, profile.coordinates)

      if (previousDistance > alertRadius && nextDistance <= alertRadius) {
        nextAlerts.push({
          id: profile.id,
          distance: Math.round(nextDistance),
        })
      }
    }

    setProximityAlerts(nextAlerts)

    if (nextAlerts.length > 0) {
      const createdAt = new Date().toISOString()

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

    setIsNearProfile(!isNearProfile)
  }

  return (
    <main className="alertly-page">
      <header className="alertly-header">
        <h1>
          Alertly<span>.</span>
        </h1>

        <nav aria-label="Main navigation">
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
                onClick={moveDemoPosition}
              >
                {isNearProfile ? 'Reset position' : 'Advance demo'}
              </button>
            </div>

            <div aria-live="polite">
              {proximityAlerts.length > 0 && (
                <div className="proximity-alert">
                  <strong>Demo proximity alert</strong>

                  {proximityAlerts.map((alert) => (
                    <p key={alert.id}>
                      Demo location {alert.id} is {alert.distance} m away.
                    </p>
                  ))}

                  <button type="button" onClick={() => setProximityAlerts([])}>
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            <MapView
              profiles={visibleProfiles}
              selectedProfile={selectedProfile}
              onSelectProfile={setSelectedProfileId}
              demoPosition={demoPosition}
              alertRadius={alertRadius}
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

  {visibleProfiles.length === 0 ? (
    <p className="profiles-panel__empty">No profiles match your search.</p>
  ) : (
    <ul>
      {visibleProfiles.map((profile) => (
        <li key={profile.id}>
          <button
            type="button"
            aria-pressed={selectedProfile?.id === profile.id}
            onClick={() => setSelectedProfileId(profile.id)}
          >
            <span className="profile-row__dot" aria-hidden="true" />
            <strong>{profile.id}</strong>
            <span className="profile-row__age">Age {profile.age}</span>
            <span className="profile-row__arrow" aria-hidden="true">›</span>
          </button>
        </li>
      ))}
    </ul>
  )}

  <ProfileDetails
    profile={selectedProfile}
    onClose={() => setSelectedProfileId(null)}
  />

  <p className="demo-data-note">Student prototype · Fictional data</p>
</aside>
        </div>
      </div>

      {activePage === 'Alerts' && <AlertsHistory alerts={alertHistory} />}

      {activePage === 'Resources' && (
        <section className="alerts-history">
          <h2>Resources</h2>
          <p>
            Alertly is a student prototype. All profiles and marker locations
            are fictional.
          </p>
          <p>Open Feeling Unsafe? to access the Get Help panel.</p>
        </section>
      )}

      <div hidden={activePage !== 'Settings'}>
        <SettingsPage
          contact={emergencyContact}
          onSave={saveEmergencyContact}
        />
      </div>
    </main>
  )
}