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
  return (
    <section className="alerts-page" aria-labelledby="alerts-title">
<header className="alerts-page__header">
  <div>
    <h2 id="alerts-title">Alerts</h2>
    <p>Proximity alerts from your current demo session.</p>
  </div>

  {alerts.length > 0 && (
    <button
      type="button"
      className="alerts-page__clear"
      onClick={onClearHistory}
    >
      Clear History
    </button>
  )}
</header>

      {alerts.length === 0 ? (
        <div className="alerts-empty">
          <h3>No alerts yet</h3>
          <p>
            Run the demo on the map to see what happens when you enter an
            alert radius.
          </p>
        </div>
      ) : (
        <ul className="alerts-list">
          {alerts.map((alert) => (
            <li key={alert.eventId} className="alert-card">
              <div className="alert-card__heading">
                <h3>{alert.id} · Proximity alert</h3>

                <time dateTime={alert.createdAt}>
                  {timeFormatter.format(new Date(alert.createdAt))}
                </time>
              </div>

              <p>
                This demo location was <strong>{alert.distance} m away</strong>{' '}
                when it entered your <strong>{alert.radius} m radius</strong>.
              </p>

              <button
                className="alert-card__action"
                type="button"
                aria-label={`View ${alert.id} on map`}
                onClick={() => onViewProfile(alert.id)}
              >
                View on Map <span aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}