import { useRef, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import MapView from './MapView.jsx'
import ProfilesPanel from './ProfilesPanel.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import RoutePlanner, { MapPointPicker } from './walking-route/RoutePlanner.jsx'
import { useWalkingRoute } from './walking-route/useWalkingRoute.js'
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
  profiles,
  selectedProfile,
  setSelectedProfileId,
  demoPosition,
  demoStep,
  query,
  setQuery,
  onlyWithinRadius,
  setOnlyWithinRadius,
}) {
  const planner = useWalkingRoute(isVisible, alertRadius, profiles)
  const plannerTrigger = useRef(null)
  const [resetViewRequest, setResetViewRequest] = useState(0)
  const showDemo = !planner.loading && !planner.result

  function closePlanner() {
    planner.close()
    plannerTrigger.current?.focus()
  }

  function findRoute() {
    onResetDemo()
    planner.findRoute()
  }

  function finishRoute() {
    onResetDemo()
    setSelectedProfileId(null)
    setResetViewRequest((request) => request + 1)
    closePlanner()
  }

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
              {showDemo && (
                <>
                  <Button className="demo-toolbar__start" disabled={isDemoFinished} onClick={onToggleDemo}>
                    {demoButtonLabel}
                  </Button>
                  <Button onClick={onResetDemo}>Reset</Button>
                </>
              )}
              <Button ref={plannerTrigger} icon="pin" aria-expanded={planner.open} onClick={() => {
                if (planner.open) closePlanner()
                else planner.setOpen(true)
              }}>
                Find a Route
              </Button>
            </div>

            <div className="demo-legend">
              {showDemo && (
                <span className="demo-legend__label">
                  <span className="demo-legend__dot" aria-hidden="true" />
                  Your demo location
                </span>
              )}
              <span className="demo-legend__label">
                <span className="demo-legend__dot demo-legend__dot--profile" aria-hidden="true" />
                Fictional demo profiles
              </span>
              {showDemo && (
                <span className="demo-legend__status" data-within-radius={hasProfileWithinRadius} role="status">
                  {hasProfileWithinRadius ? 'Demo profile within radius' : 'No demo profiles within radius'}
                </span>
              )}
            </div>
          </div>

          <div className="map-frame">
            <div className="map-canvas">
              {planner.picking && (
                <MapPointPicker point={planner.picking} message={planner.message} onCancel={() => planner.setPicking(null)} />
              )}
              <MapView
                isVisible={isVisible}
                theme={theme}
                profiles={visibleProfiles.map(({ profile }) => profile)}
                selectedProfile={planner.open ? null : selectedProfile}
                onSelectProfile={setSelectedProfileId}
                demoPosition={demoPosition}
                demoStep={demoStep}
                alertRadius={alertRadius}
                hasProfileWithinRadius={hasProfileWithinRadius}
                showDemo={showDemo}
                resetViewRequest={resetViewRequest}
                planner={planner}
              />

              <div className="map-frame__alerts" aria-live="polite">
                {showDemo && proximityAlerts.length > 0 && (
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

            {selectedProfile && !planner.open && (
              <div className="map-profile-overlay">
                <ProfileDetails profile={selectedProfile} onClose={() => setSelectedProfileId(null)} />
              </div>
            )}
          </div>
        </section>

        {planner.open ? (
          <RoutePlanner
            planner={planner}
            radius={alertRadius}
            onClose={closePlanner}
            onFindRoute={findRoute}
            onFinish={finishRoute}
          />
        ) : (
          <ProfilesPanel
            visibleProfiles={visibleProfiles}
            selectedProfile={selectedProfile}
            setSelectedProfileId={setSelectedProfileId}
            query={query}
            setQuery={setQuery}
            onlyWithinRadius={onlyWithinRadius}
            setOnlyWithinRadius={setOnlyWithinRadius}
          />
        )}
      </div>
    </main>
  )
}
