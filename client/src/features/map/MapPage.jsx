import { useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { DEMO_ROUTE } from './data/demoRoute.js'
import { focusPoint, mapPadding } from './mapPadding.js'
import MapView from './MapView.jsx'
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
}) {
  const planner = useWalkingRoute(isVisible, alertRadius, profiles)
  const mapRef = useRef(null)
  const pageRef = useRef(null)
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

  useLayoutEffect(() => {
    if (!isVisible) return
    const page = pageRef.current
    const header = page.closest('.alertly-page').querySelector('.alertly-header')
    const mark = header.querySelector('.alertly-mark')
    const safety = header.querySelector('.safety-panel summary')
    const rail = page.querySelector('.map-view-controls')
    const toolbar = page.querySelector('.demo-toolbar')

    function alignControls() {
      const bounds = page.getBoundingClientRect()
      page.style.setProperty('--header-height', header.offsetHeight + 'px')
      page.style.setProperty('--map-left', mark.getBoundingClientRect().left - bounds.left + 'px')
      page.style.setProperty('--map-right', bounds.right - safety.getBoundingClientRect().right + 'px')
      page.style.setProperty('--rail-width', rail.getBoundingClientRect().width + 'px')
      page.style.setProperty('--toolbar-width', toolbar.getBoundingClientRect().width + 'px')
    }

    alignControls()
    const observer = new ResizeObserver(alignControls)
    for (const element of [page, header, mark, safety, rail, toolbar]) observer.observe(element)
    return () => observer.disconnect()
  }, [isVisible])

  function togglePlanner() {
    if (planner.open) {
      closePlanner()
    } else {
      planner.setOpen(true)
    }
  }

  function showRoute() {
    const map = mapRef.current
    map.fitBounds(DEMO_ROUTE, { ...mapPadding(map), animate: false })
  }

  const controls = [
    { label: 'Show Full Map', icon: 'route', onClick: showRoute },
    {
      label: 'Recenter Map', icon: 'crosshair', disabled: !showDemo,
      onClick: () => focusPoint(mapRef.current, demoPosition),
    },
    { label: 'Zoom In', icon: 'plus', onClick: () => mapRef.current.zoomIn() },
    { label: 'Zoom Out', icon: 'minus', onClick: () => mapRef.current.zoomOut() },
    {
      label: 'Find a Route', icon: 'navigation', ref: plannerTrigger,
      'aria-expanded': planner.open, onClick: togglePlanner,
    },
  ]

  return (
    <main className="map-page" ref={pageRef}>
      <h1 className="sr-only">Map</h1>
      <section className="map-layout" aria-label="Sarajevo map">
        <MapView
          mapRef={mapRef}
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

        <div className="map-view-controls" role="group" aria-label="Map controls">
          {controls.map(({ label, ...props }) => (
            <Button key={label} title={label} aria-label={label} {...props}>
              {label}
            </Button>
          ))}
        </div>

        <div className="map-panels">
          {planner.picking && (
            <MapPointPicker point={planner.picking} message={planner.message} onCancel={() => planner.setPicking(null)} />
          )}
          {planner.open && (
            <RoutePlanner
              planner={planner}
              radius={alertRadius}
              onClose={closePlanner}
              onFindRoute={findRoute}
              onFinish={finishRoute}
            />
          )}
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

        {selectedProfile && (
          <div className="map-profile-overlay">
            <ProfileDetails profile={selectedProfile} onClose={() => setSelectedProfileId(null)} />
          </div>
        )}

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
          </div>
        </div>
      </section>
    </main>
  )
}
