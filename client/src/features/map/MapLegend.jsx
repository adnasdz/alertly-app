import { Button } from '../../components/ui/Button.jsx'
import { AssistanceLegend } from './Assistance.jsx'

export default function MapLegend({
  legendRef, planner, showDemo, demo, assistance, zones, hasProfileWithinRadius, mobile, alerts,
}) {
  const { routeStatus: demoRouteStatus, routeMessage: demoRouteMessage, reloadDemoRoute } = demo
  return (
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
  )
}
