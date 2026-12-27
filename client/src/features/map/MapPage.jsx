import { useEffect, useEffectEvent, useRef, useState } from 'react'
import MapView from './MapView.jsx'
import { AssistanceDialog } from './Assistance.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import RoutePlanner, { MapPointPicker } from './walking-route/RoutePlanner.jsx'
import { useWalkingRoute } from './walking-route/useWalkingRoute.js'
import { useZones } from './useZones.js'
import { ZonesOption } from './Zones.jsx'
import './map-page.css'
import MapControls from './MapControls.jsx'
import MapLegend from './MapLegend.jsx'
import DemoControls from './DemoControls.jsx'
import { useMapViewport } from './useMapViewport.js'
import './map-dialogs.css'
import './assistance-check-in.css'
import './map-controls.css'
import './map-legend.css'
import './map-responsive.css'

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
  const { demoRoute, demoStep, demoPosition } = demo
  const viewport = useMapViewport(isVisible, mobile, demo)
  const { mapRef, pageRef, resetViewRequest } = viewport
  const hasProfileWithinRadius = currentProximity.length > 0
  const planner = useWalkingRoute(isVisible, alertRadius, profiles, profilesStatus)
  const [demoOpen, setDemoOpen] = useState(false)
  const demoTrigger = useRef(null)
  const assistanceDialog = useRef(null)
  const [assistance, setAssistance] = useState([])
  const [zonesShown, setZonesShown] = useState(false)
  const { zones, error: zonesError } = useZones(zonesShown)
  const plannerTrigger = useRef(null)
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
    viewport.resetView()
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

  function togglePlanner() {
    setDemoOpen(false)
    if (planner.open && !demoOpen) {
      closePlanner()
    } else {
      planner.setOpen(true)
    }
  }

  function toggleControls() {
    if (demoOpen) closeDemo()
    else {
      planner.setPicking(null)
      setDemoOpen(true)
    }
  }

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

        <MapControls
          mobile={mobile}
          viewport={viewport}
          demoRouteStatus={demo.routeStatus}
          showDemo={showDemo}
          onCheckIn={onCheckIn}
          assistance={assistance}
          assistanceDialog={assistanceDialog}
          planner={planner}
          plannerTrigger={plannerTrigger}
          togglePlanner={togglePlanner}
          demoTrigger={demoTrigger}
          demoOpen={demoOpen}
          onToggleControls={toggleControls}
        >
          <AssistanceDialog dialog={assistanceDialog} filters={assistance} setFilters={setAssistance} mapRef={mapRef} zones={zones}>
            <ZonesOption shown={zonesShown} onChange={setZonesShown} error={zonesError} />
          </AssistanceDialog>
        </MapControls>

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

        <MapLegend
          legendRef={legendRef}
          planner={planner}
          showDemo={showDemo}
          demo={demo}
          assistance={assistance}
          zones={zones}
          hasProfileWithinRadius={hasProfileWithinRadius}
          mobile={mobile}
          alerts={alerts}
        />

        <DemoControls
          mobile={mobile}
          demoOpen={demoOpen}
          closeDemo={closeDemo}
          alertRadius={alertRadius}
          onRadiusChange={onRadiusChange}
          radiusOptions={radiusOptions}
          showDemo={showDemo}
          plannerLoading={planner.loading}
          demo={demo}
          onToggleDemo={onToggleDemo}
          resetMap={resetMap}
        />
      </section>
    </main>
  )
}
