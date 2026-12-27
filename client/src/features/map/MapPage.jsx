import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import MapView from './MapView.jsx'
import { AssistanceDialog, AssistanceLegend } from './Assistance.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import RoutePlanner, { MapPointPicker } from './walking-route/RoutePlanner.jsx'
import { useWalkingRoute } from './walking-route/useWalkingRoute.js'
import { useZones } from './useZones.js'
import { ZonesOption } from './Zones.jsx'
import './map-page.css'

export default function MapPage({
  initialTool,
  mobile,
  onCheckIn,
  legendRef,
  isVisible,
  theme,
  alertRadius,
  radiusOptions,
  onRadiusChange,
  demo,
  onToggleDemo,
  onResetDemo,
  currentProximity,
  alertsEnabled,
  profilesStatus,
  onRetryProfiles,
  visibleProfiles,
  profiles,
  selectedProfile,
  setSelectedProfileId,
}) {
  const {
    demoRoute, routeStatus: demoRouteStatus, routeMessage: demoRouteMessage, reloadDemoRoute,
    demoStep, demoPosition, isDemoFinished, demoButtonLabel,
  } = demo
  const hasProfileWithinRadius = currentProximity.length > 0
  const planner = useWalkingRoute(isVisible, alertRadius, profiles, profilesStatus)
  const [demoOpen, setDemoOpen] = useState(false)
  const demoTrigger = useRef(null)
  const mapRef = useRef(null)
  const assistanceDialog = useRef(null)
  const [assistance, setAssistance] = useState([])
  const [zonesShown, setZonesShown] = useState(false)
  const { zones, error: zonesError } = useZones(zonesShown)
  const pageRef = useRef(null)
  const plannerTrigger = useRef(null)
  const [resetViewRequest, setResetViewRequest] = useState(0)
  const showDemo = !planner.loading && !planner.result

  const openTool = useEffectEvent((tool) => {
    if (tool === 'route') planner.setOpen(true)
    if (tool === 'checkin') onCheckIn()
    if (tool === 'assistance') assistanceDialog.current.showModal()
  })

  useEffect(() => {
    if (isVisible && initialTool) openTool(initialTool)
  }, [isVisible, initialTool])

  const alerts = (
    <div className="map-frame__alerts" aria-live="polite">
      {showDemo && currentProximity.length > 0 && (
        <div className="proximity-alert">
          <strong>
            {alertsEnabled ? 'Currently within alert radius' : 'Nearby (visual proximity only; alerts are off)'}
          </strong>
          {currentProximity.map((profile) => (
            <p key={profile.id}>Profile {profile.id} is {profile.distance} m away.</p>
          ))}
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
    if (planner.profilesStatus !== 'ready') return
    onResetDemo()
    planner.findRoute()
  }

  function restoreDefaultView() {
    onResetDemo()
    setSelectedProfileId(null)
    setResetViewRequest((request) => request + 1)
  }

  function finishRoute() {
    restoreDefaultView()
    closePlanner()
  }

  function resetMap() {
    restoreDefaultView()
    planner.close()
    setAssistance([])
    setZonesShown(false)
    if (demoOpen) closeDemo()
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
    if (!map || demoRoute.length < 2 || demoRouteStatus !== 'ready') return
    map.stop()
    map.invalidateSize({ pan: false })
    requestAnimationFrame(() => {
      map.invalidateSize({ pan: false })
      map.fitBounds(demoRoute, {
        padding: [64, 64],
        maxZoom: 15,
        animate: true,
        duration: 0.4,
      })
    })
  }

  function recenterDemo() {
    const map = mapRef.current
    if (!map) return
    map.stop()
    map.invalidateSize({ pan: false })
    requestAnimationFrame(() => {
      map.invalidateSize({ pan: false })
      map.panTo(demoPosition, { animate: true, duration: 0.35 })
    })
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
          assistance={assistance}
          zones={zones}
          onRouteToPlace={place => {
            setDemoOpen(false)
            setSelectedProfileId(null)
            planner.selectPoint('destination', place)
            planner.setOpen(true)
          }}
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
          demoRoute={demoRoute}
          alertRadius={alertRadius}
          hasProfileWithinRadius={hasProfileWithinRadius}
          showDemo={showDemo}
          resetViewRequest={resetViewRequest}
          planner={planner}
        />

        <div className="map-view-controls" role="group" aria-label="Map controls">
          <Button title="Show Demo Route" aria-label="Show Demo Route" icon="route" disabled={demoRouteStatus !== 'ready'} onClick={showRoute}>
            {!mobile && 'Show Demo Route'}
          </Button>
          <Button
            title="Recenter Map" aria-label="Recenter Map" icon="crosshair"
            disabled={!showDemo} onClick={recenterDemo}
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
          <div className="map-tools">
            <Button icon="clock" aria-label="Journey Check-In" title="Journey Check-In" onClick={onCheckIn} />
            <Button icon="lifebuoy" aria-label="Points of Assistance" title="Points of Assistance"
              aria-pressed={assistance.length > 0} onClick={() => assistanceDialog.current.showModal()} />
          </div>
        </div>
        <AssistanceDialog dialog={assistanceDialog} filters={assistance} setFilters={setAssistance} mapRef={mapRef} zones={zones}>
          <ZonesOption shown={zonesShown} onChange={setZonesShown} error={zonesError} />
        </AssistanceDialog>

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
              Route Controls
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
              onRetryProfiles={onRetryProfiles}
            />
          )}
          {!mobile && alerts}
        </div>

        {selectedProfile && (!mobile || (!planner.open && !demoOpen)) && (
          <div className="map-profile-overlay">
            <ProfileDetails profile={selectedProfile} onClose={() => setSelectedProfileId(null)} />
          </div>
        )}

        <div className="demo-legend" ref={legendRef}>
          {planner.result && (
            <>
              <span className="demo-legend__label" style={{ color: 'var(--blue)' }}>
                <span className="route-swatch" data-selected={planner.selection === 'shortest'} />
                Shortest Route
              </span>
              {!planner.result.identical && (
                <span className="demo-legend__label" style={{ color: 'var(--mint)' }}>
                  <span className="route-swatch" data-selected={planner.selection === 'avoiding'} />
                  Profile-Avoiding Route
                </span>
              )}
            </>
          )}
          {showDemo && (
            <span className="demo-legend__label">
              <span className="demo-legend__dot" aria-hidden="true" />
              Your location
            </span>
          )}
          {(demoRouteStatus !== 'ready' || (showDemo && demoRouteMessage)) && (
            <span className="demo-route-status" role={demoRouteStatus === 'error' ? 'alert' : 'status'}>
              {demoRouteStatus === 'loading' ? 'Loading walkable IUS to Stup route…' : demoRouteMessage}
              {demoRouteStatus === 'error' && <Button onClick={reloadDemoRoute}>Retry</Button>}
            </span>
          )}
          <span className="demo-legend__label">
            <span className="demo-legend__dot demo-legend__dot--profile" aria-hidden="true" />
            Fictional profiles
          </span>
          <AssistanceLegend filters={assistance} />
          {zones.length > 0 && (
            <span className="demo-legend__label">
              <span className="route-swatch" aria-hidden="true" />
              Fictional zones
            </span>
          )}
          {showDemo && (
            <span className="demo-legend__status" data-within-radius={hasProfileWithinRadius} role="status">
              {hasProfileWithinRadius ? 'Profile within radius' : 'No profiles within radius'}
            </span>
          )}
          {mobile && alerts}
        </div>

        <div className="demo-toolbar" id="demo-controls" hidden={mobile && !demoOpen}>
          {mobile && (
            <div className="demo-toolbar__header">
              <strong>Route Controls</strong>
              <Button onClick={closeDemo} aria-label="Close route controls">Close</Button>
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
              {planner.loading ? 'Calculating a walking route…' : 'Finish or clear your walking route to resume playback.'}
            </p>
          )}
          <div className="demo-toolbar__actions">
            {showDemo && (
              <Button className="demo-toolbar__start" disabled={isDemoFinished || demoRouteStatus !== 'ready'} onClick={onToggleDemo}>
                {demoButtonLabel}
              </Button>
            )}
            <Button onClick={resetMap}>Reset</Button>
          </div>
        </div>
      </section>
    </main>
  )
}
