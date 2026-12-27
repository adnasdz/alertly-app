import { Button } from '../../components/ui/Button.jsx'

export default function DemoControls({
  mobile, demoOpen, closeDemo, alertRadius, onRadiusChange, radiusOptions,
  showDemo, plannerLoading, demo, onToggleDemo, resetMap,
}) {
  const { isDemoFinished, routeStatus: demoRouteStatus, demoButtonLabel } = demo
  return (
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
          {plannerLoading ? 'Calculating a walking route…' : 'Finish or clear your walking route to resume playback.'}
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
  )
}
