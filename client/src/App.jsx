import { useState } from 'react'
import MapView from './features/map/MapView.jsx'
import ProfileDetails from './features/map/ProfileDetails.jsx'
import { demoProfiles } from './features/map/demoProfiles.js'
import { distanceInMeters } from './features/map/distance.js'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import SafetyPanel from './features/safety/SafetyPanel.jsx'
import './styles/map.css'

const DEMO_START = [43.8450, 18.4115]
const DEMO_NEAR_PROFILE = [43.8556, 18.4131]
const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]

export default function App() {
  const [query, setQuery] = useState('')
  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const [isNearProfile, setIsNearProfile] = useState(false)
  const [alertRadius, setAlertRadius] = useState(250)
  const [proximityAlerts, setProximityAlerts] = useState([])
  const [alertHistory, setAlertHistory] = useState([])

  const search = query.trim().toLowerCase()
  const demoPosition = isNearProfile ? DEMO_NEAR_PROFILE : DEMO_START

  const visibleProfiles = demoProfiles.filter((profile) =>
    profile.id.toLowerCase().includes(search),
  )

  const selectedProfile = visibleProfiles.find(
    (profile) => profile.id === selectedProfileId,
  )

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
  <h1>Alertly.</h1>
  <SafetyPanel />
</header>
      <p>Student prototype · All profiles and marker locations are fictional.</p>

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
                  style={{ font: 'inherit', padding: '0.25rem' }}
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
          <AlertsHistory alerts={alertHistory} />
        </section>

        <aside className="profiles-panel">
          <h2>Demo Profiles</h2>

          <label htmlFor="profile-search">Search by profile ID</label>
          <input
            id="profile-search"
            type="search"
            placeholder="e.g. ALT-002"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{ display: 'block', width: '100%', marginTop: '0.5rem' }}
          />

          <p aria-live="polite">{visibleProfiles.length} profiles shown</p>

          {visibleProfiles.length === 0 ? (
            <p>No profiles match your search.</p>
          ) : (
            <ul>
              {visibleProfiles.map((profile) => (
                <li key={profile.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedProfileId(profile.id)}
                  >
                    {profile.id} · Age {profile.age}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <ProfileDetails
            profile={selectedProfile}
            onClose={() => setSelectedProfileId(null)}
          />
        </aside>
      </div>
    </main>
  )
}