import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import './alerts.css'

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

export default function AlertsHistory({
  alerts,
  onViewAlert,
  onClearHistory,
  alertsEnabled,
  onNavigate,
}) {
  return (
    <main className="alerts-page" aria-labelledby="alerts-title">
      <header className="alerts-page__header">
        <div>
          <h1 id="alerts-title">Alerts</h1>
          <p>Proximity alerts from this session.</p>
        </div>

        {alerts.length > 0 && (
          <Button onClick={onClearHistory}>Clear History</Button>
        )}
      </header>

      {alerts.length === 0 ? (
        <div className="alerts-empty">
          <span className="alerts-empty__icon"><Icon name="siren" /></span>
          <div>
            <h2>No alerts yet</h2>
            <p>
              {alertsEnabled
                ? 'Start the route on the Map to see when a profile enters your alert radius.'
                : 'Proximity alerts are turned off. Turn them on in Settings, then start the route on the Map.'}
            </p>
            <Button onClick={() => onNavigate(alertsEnabled ? 'Map' : 'Settings')}>
              {alertsEnabled ? 'Open the Map' : 'Open Settings'}
            </Button>
          </div>
        </div>
      ) : (
        <ul className="alerts-list">
          {alerts.map((alert) => (
            <li key={alert.eventId} className="alert-card">
              <div className="alert-card__heading">
                <h2>{alert.name || 'Fictional profile'} · Proximity alert</h2>

                <time dateTime={alert.createdAt}>
                  {timeFormatter.format(new Date(alert.createdAt))}
                </time>
              </div>

              <p>
                This profile was <strong>{alert.distance} m away</strong>{' '}
                when it entered your <strong>{alert.radius} m radius</strong>.
              </p>

              <Button
                icon="pin"
                aria-label={`View on Map: ${alert.name || 'fictional profile'}`}
                onClick={() => onViewAlert(alert)}
              >
                View on Map
              </Button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
