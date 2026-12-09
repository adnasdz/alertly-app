import MapView from './MapView.jsx'
import ProfilesPanel from './ProfilesPanel.jsx'
import ProfileDetails from './ProfileDetails.jsx'

export default function MapPage({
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
  showDemoZones,
  setShowDemoZones,
  query,
  setQuery,
  onlyWithinRadius,
  setOnlyWithinRadius,
}) {
  return (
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
                onChange={onRadiusChange}
              >
                {radiusOptions.map((radius) => (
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
            onClick={onToggleDemo}
          >
            {demoButtonLabel}
          </button>
  
          <button
            type="button"
            className="demo-toolbar__button"
            onClick={onResetDemo}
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
  
              <button type="button" onClick={onDismissAlerts}>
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

{selectedProfile && (
  <div className="map-profile-overlay">
    <ProfileDetails
      profile={selectedProfile}
      onClose={() => setSelectedProfileId(null)}
    />
  </div>
)}

      </section>
  
      <ProfilesPanel
  visibleProfiles={visibleProfiles}
  selectedProfile={selectedProfile}
  setSelectedProfileId={setSelectedProfileId}
  query={query}
  setQuery={setQuery}
  onlyWithinRadius={onlyWithinRadius}
  setOnlyWithinRadius={setOnlyWithinRadius}
  showDemoZones={showDemoZones}
  setShowDemoZones={setShowDemoZones}
/>

    </div>
  )
}
