import { Button } from '../../components/ui/Button.jsx'
import MapView from './MapView.jsx'
import ProfilesPanel from './ProfilesPanel.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import './map-page.css'

export default function MapPage({
  isVisible,
  theme,
  alertRadius,
  radiusOptions,
  onRadiusChange,
  isDemoFinished,
  onToggleDemo,
  demoButtonLabel,
  onResetDemo,
  hasProfileWithinRadius,
  proximityAlerts,
  onDismissAlerts,
  visibleProfiles,
  selectedProfile,
  setSelectedProfileId,
  demoPosition,
  demoStep,
  query,
  setQuery,
  onlyWithinRadius,
  setOnlyWithinRadius,
}) {
  return (
    <main className="map-page">
      <h1 className="sr-only">Map</h1>

      <div className="map-layout">
        <section className="map-demo" aria-label="Sarajevo map">
          <div className="demo-toolbar">
            <label className="demo-toolbar__radius">
              Alert radius
              <select id="alert-radius" value={alertRadius} onChange={onRadiusChange}>
                {radiusOptions.map((radius) => (
                  <option key={radius} value={radius}>{radius} m</option>
                ))}
              </select>
            </label>

            <div className="demo-toolbar__actions">
              <Button className="demo-toolbar__start" disabled={isDemoFinished} onClick={onToggleDemo}>
                {demoButtonLabel}
              </Button>
              <Button onClick={onResetDemo}>Reset</Button>
            </div>

            <div className="demo-legend">
              <span className="demo-legend__label">
                <span className="demo-legend__dot" aria-hidden="true" />
                Your demo location
              </span>
              <span className="demo-legend__label">
                <span className="demo-legend__dot demo-legend__dot--profile" aria-hidden="true" />
                Fictional demo profiles
              </span>
              <span className="demo-legend__status" data-within-radius={hasProfileWithinRadius} role="status">
                {hasProfileWithinRadius ? 'Demo profile within radius' : 'No demo profiles within radius'}
              </span>
            </div>
          </div>

          <div className="map-frame">
            <div className="map-canvas">
              <MapView
                isVisible={isVisible}
                theme={theme}
                profiles={visibleProfiles.map(({ profile }) => profile)}
                selectedProfile={selectedProfile}
                onSelectProfile={setSelectedProfileId}
                demoPosition={demoPosition}
                demoStep={demoStep}
                alertRadius={alertRadius}
                hasProfileWithinRadius={hasProfileWithinRadius}
              />

              <div className="map-frame__alerts" aria-live="polite">
                {proximityAlerts.length > 0 && (
                  <div className="proximity-alert">
                    <strong>Demo proximity alert</strong>
                    {proximityAlerts.map((alert) => (
                      <p key={alert.id}>Demo location {alert.id} entered your alert radius at {alert.distance} m.</p>
                    ))}
                    <Button onClick={onDismissAlerts}>Dismiss</Button>
                  </div>
                )}
              </div>
            </div>

            {selectedProfile && (
              <div className="map-profile-overlay">
                <ProfileDetails profile={selectedProfile} onClose={() => setSelectedProfileId(null)} />
              </div>
            )}
          </div>
        </section>

        <ProfilesPanel
          visibleProfiles={visibleProfiles}
          selectedProfile={selectedProfile}
          setSelectedProfileId={setSelectedProfileId}
          query={query}
          setQuery={setQuery}
          onlyWithinRadius={onlyWithinRadius}
          setOnlyWithinRadius={setOnlyWithinRadius}
        />
      </div>
    </main>
  )
}
