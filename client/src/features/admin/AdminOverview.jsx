const ACTIVITY = [
  ['alert_generated', 'Alerts generated', 'A profile entered someone’s radius. Every repeat counts.'],
  ['alert_view', 'Alerts opened', 'A user opened an alert from the Alerts page.'],
  ['profile_view', 'Profiles opened', 'Profile details opened, from the map or an alert.'],
  ['map_opened', 'Map visits', 'Times a user went to the map.'],
  ['support_opened', 'Silent Support visits', 'Times a user went to Silent Support.'],
]

function StatCard({ label, value, hint }) {
  return (
    <article className="admin-stat-card">
      <p>{label}</p>
      <strong>{value ?? 0}</strong>
      {hint && <small>{hint}</small>}
    </article>
  )
}

export default function AdminOverview({ statistics, eventCounts, profileActivity, profiles }) {
  const profileName = (id) => {
    const profile = profiles.find((item) => item.id === id)
    return profile ? `${profile.first_name} ${profile.last_name}` : `Deleted profile (${id})`
  }

  return (
    <section>
      <h2>System overview</h2>
      <div className="admin-stat-grid">
        <StatCard label="Users" value={statistics.totalUsers} />
        <StatCard label="Profiles" value={statistics.totalProfiles} />
        <StatCard label="Zones" value={statistics.totalZones} />
        <StatCard label="Events" value={statistics.totalEvents} />
      </div>

      <h2 className="admin-subtitle">What users do</h2>
      <div className="admin-stat-grid">
        {ACTIVITY.map(([type, label, hint]) => (
          <StatCard key={type} label={label} value={eventCounts[type]} hint={hint} />
        ))}
      </div>

      <h2 className="admin-subtitle">Most active profiles</h2>
      {profileActivity.length === 0 ? (
        <p>No alerts or profile views yet. They appear once a user runs the demo route.</p>
      ) : (
        <div className="admin-table-wrapper" tabIndex={0} role="region" aria-label="Most active profiles">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Profile</th>
                <th>Alerts generated</th>
                <th>Alerts opened</th>
                <th>Profile opened</th>
              </tr>
            </thead>
            <tbody>
              {profileActivity.map((row) => (
                <tr key={row.profile_id}>
                  <td>{profileName(row.profile_id)}</td>
                  <td>{row.alerts_generated}</td>
                  <td>{row.alerts_viewed}</td>
                  <td>{row.profile_views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
