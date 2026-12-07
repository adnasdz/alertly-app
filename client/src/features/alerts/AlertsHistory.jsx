const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

export default function AlertsHistory({ alerts }) {
  return (
    <section className="alerts-history" aria-labelledby="alerts-history-title">
      <h2 id="alerts-history-title">Alerts History</h2>

      {alerts.length === 0 ? (
        <p>No alerts in this session.</p>
      ) : (
        <ul>
          {alerts.map((alert) => (
            <li key={alert.eventId}>
              <time dateTime={alert.createdAt}>
                {timeFormatter.format(new Date(alert.createdAt))}
              </time>
              <span>
                Demo location <strong>{alert.id}</strong> was {alert.distance} m
                away when it entered your {alert.radius} m alert radius.
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}