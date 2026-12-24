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
  onViewProfile,
  onClearHistory,
}) {
    const handleViewAlert = (alert) => {
    fetch('/api/analytics/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        event_type: 'alert_view',
        event_data: {
          alert_id: alert.eventId,
          profile_id: alert.id,
          action: 'view_on_map',
        },
      }),
    }).catch((error) => {
      console.error('Could not record alert activity:', error)
    })

    onViewProfile(alert.id)
  }
  return (
    <main className="alerts-page" aria-labelledby="alerts-title">
      <header className="alerts-page__header">
        <div>
          <h1 id="alerts-title">Alerts</h1>
          <p>Proximity alerts from your current demo session.</p>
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
            <p>Run the map demo to see when a fictional profile enters your alert radius.</p>
          </div>
        </div>
      ) : (
        <ul className="alerts-list">
          {alerts.map((alert) => (
            <li key={alert.eventId} className="alert-card">
              <div className="alert-card__heading">
                <h2>{alert.id} · Proximity alert</h2>

                <time dateTime={alert.createdAt}>
                  {timeFormatter.format(new Date(alert.createdAt))}
                </time>
              </div>

              <p>
                This demo location was <strong>{alert.distance} m away</strong>{' '}
                when it entered your <strong>{alert.radius} m radius</strong>.
              </p>

              <Button
                icon="pin"
                aria-label={`View ${alert.id} on map`}
               onClick={() => handleViewAlert(alert)}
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
