import { Button } from '../../components/ui/Button.jsx'

export default function MapControls({
  mobile, viewport, demoRouteStatus, showDemo, onCheckIn, assistance, assistanceDialog,
  planner, plannerTrigger, togglePlanner, demoTrigger, demoOpen, onToggleControls, children,
}) {
  const { mapRef, showRoute, recenterDemo } = viewport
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
    <>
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
      {children}
      {mobile && (
        <div className="map-thumb-actions">
          {routeButton}
          <Button
            ref={demoTrigger}
            aria-expanded={demoOpen}
            aria-controls="demo-controls"
            onClick={onToggleControls}
          >
            Route Controls
          </Button>
        </div>
      )}
    </>
  )
}
