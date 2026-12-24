import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { DEMO_ROUTE } from './data/demoRoute.js'
import { focusPoint, mapPadding } from './mapPadding.js'
import MapView from './MapView.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import RoutePlanner, { MapPointPicker } from './walking-route/RoutePlanner.jsx'
import { useWalkingRoute } from './walking-route/useWalkingRoute.js'
import './map-page.css'

export default function MapPage({
  mobile,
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
  const [demoOpen, setDemoOpen] = useState(false)
  const demoTrigger = useRef(null)
  const mapRef = useRef(null)
  const pageRef = useRef(null)
  const plannerTrigger = useRef(null)
  const [resetViewRequest, setResetViewRequest] = useState(0)
  const trackedAlerts = useRef(new Set())
  const showDemo = !planner.loading && !planner.result
  useEffect(() => {
  if (!isVisible || !showDemo || proximityAlerts.length === 0) return

  proximityAlerts.forEach((alert) => {
    if (trackedAlerts.current.has(alert.id)) return

    trackedAlerts.current.add(alert.id)

    fetch('/api/analytics/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        event_type: 'alert_view',
        event_data: {
          alert_id: alert.id,
          distance: alert.distance,
          page: 'map',
        },
      }),
    }).catch((error) => {
      console.error('Could not record alert activity:', error)
    })
  })
}, [isVisible, showDemo, proximityAlerts])

  const alerts = (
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
  )

  function closeDemo() {
    setDemoOpen(false)
    demoTrigger.current?.focus()
  }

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

  if (demoOpen && (!isVisible || !mobile)) setDemoOpen(false)

  const onEscape = useEffectEvent((event) => {
    if (event.key !== 'Escape' || document.querySelector('.safety-panel[open], #mobile-menu:popover-open')) return
    if (demoOpen) closeDemo()
    else if (planner.open) closePlanner()
    else if (selectedProfile) setSelectedProfileId(null)
  })

  useEffect(() => {
    if (!isVisible || !mobile) return
    document.addEventListener('keydown', onEscape)
    return () => document.removeEventListener('keydown', onEscape)
  }, [isVisible, mobile])

  useLayoutEffect(() => {
    if (!isVisible || mobile) return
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
  }, [isVisible, mobile])

  function togglePlanner() {
    setDemoOpen(false)
    if (planner.open && !demoOpen) {
      closePlanner()
    } else {
      planner.setOpen(true)
    }
  }

  function showRoute() {
    const map = mapRef.current
    map.fitBounds(DEMO_ROUTE, { ...mapPadding(map), animate: false })
  }

  const routeButton = (
    <Button
      icon="navigation"
      ref={plannerTrigger}
      title="Find a Route"
      aria-label="Find a Route"
      aria-expanded={planner.open && !demoOpen}
      onClick={togglePlanner}
    >
      Find a Route
    </Button>
  )

  return (
    <main className="map-page" ref={pageRef}>
      <h1 className="sr-only">Map</h1>
      <section className="map-layout" aria-label="Sarajevo map">
        <MapView
          mobile={mobile}
          mapRef={mapRef}
          isVisible={isVisible}
          theme={theme}
          profiles={visibleProfiles.map(({ profile }) => profile)}
          selectedProfile={planner.open ? null : selectedProfile}
          onSelectProfile={(id) => {
            setDemoOpen(false)
            setSelectedProfileId(id)
          }}
          demoPosition={demoPosition}
          demoStep={demoStep}
          alertRadius={alertRadius}
          hasProfileWithinRadius={hasProfileWithinRadius}
          showDemo={showDemo}
          resetViewRequest={resetViewRequest}
          planner={planner}
        />

        <div className="map-view-controls" role="group" aria-label="Map controls">
          <Button title="Show Full Map" aria-label="Show Full Map" icon="route" onClick={showRoute}>
            {!mobile && 'Show Full Map'}
          </Button>
          <Button
            title="Recenter Map" aria-label="Recenter Map" icon="crosshair"
            disabled={!showDemo} onClick={() => focusPoint(mapRef.current, demoPosition)}
          >
            {!mobile && 'Recenter Map'}
          </Button>
          <Button title="Zoom In" aria-label="Zoom In" icon="plus" onClick={() => mapRef.current.zoomIn()}>
            {!mobile && 'Zoom In'}
          </Button>
          <Button title="Zoom Out" aria-label="Zoom Out" icon="minus" onClick={() => mapRef.current.zoomOut()}>
            {!mobile && 'Zoom Out'}
          </Button>
          {!mobile && routeButton}
        </div>

        {mobile && (
          <div className="map-thumb-actions">
            {routeButton}
            <Button
              ref={demoTrigger}
              aria-expanded={demoOpen}
              aria-controls="demo-controls"
              onClick={() => {
                if (demoOpen) closeDemo()
                else {
                  planner.setPicking(null)
                  setDemoOpen(true)
                }
              }}
            >
              Demo Controls
            </Button>
          </div>
        )}

        <div className="map-panels" hidden={mobile && demoOpen}>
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
          {!mobile && alerts}
        </div>

        {selectedProfile && (!mobile || (!planner.open && !demoOpen)) && (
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
          {mobile && alerts}
        </div>

        <div className="demo-toolbar" id="demo-controls" hidden={mobile && !demoOpen}>
          {mobile && (
            <div className="demo-toolbar__header">
              <strong>Demo Controls</strong>
              <Button onClick={closeDemo} aria-label="Close demo controls">Close</Button>
            </div>
          )}
          <label className="demo-toolbar__radius">
            Alert radius
            <select id="alert-radius" value={alertRadius} onChange={onRadiusChange}>
              {radiusOptions.map((radius) => (
                <option key={radius} value={radius}>{radius} m</option>
              ))}
            </select>
          </label>

          {mobile && !showDemo && (
            <p role="status">
              {planner.loading ? 'Calculating a walking route…' : 'Finish or clear your walking route to start the demo.'}
            </p>
          )}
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
