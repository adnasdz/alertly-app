import { formatDate } from './formatDate.js'

const eventLabels = {
  user_login: 'User Login',
  user_logout: 'User Logout',
  user_register: 'User Registration',
  profile_view: 'Profile Viewed',
  zone_view: 'Zone Viewed',
  map_opened: 'Map Opened',
  support_opened: 'Silent Support Opened',
  alert_generated: 'Alert Generated',
  alert_view: 'Alert Viewed',
}

function getEventDetails(event) {
  if (!event.event_data) return 'No additional details'

  try {
    const data =
      typeof event.event_data === 'string'
        ? JSON.parse(event.event_data)
        : event.event_data

    const entries = Object.entries(data)

    if (entries.length === 0) {
      return 'No additional details'
    }

    return entries
      .map(([key, value]) => `${key}: ${String(value)}`)
      .join(' • ')
  } catch {
    return String(event.event_data)
  }
}

export default function ActivityTab({ events }) {
  return (
    <section>
      <h2>Recent activity</h2>
      <p>Monitor user actions and system activity.</p>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Activity</th>
              <th>User</th>
              <th>Email</th>
              <th>Details</th>
              <th>Date & Time</th>
            </tr>
          </thead>

          <tbody>
            {events.map((event) => (
              <tr key={event.id}>
                <td>
                  <strong>
                    {eventLabels[event.event_type] || event.event_type}
                  </strong>
                </td>

                <td>{event.user_name || 'Deleted user'}</td>

                <td>{event.user_email || '-'}</td>

                <td>{getEventDetails(event)}</td>

                <td>{formatDate(event.created_at)}</td>
              </tr>
            ))}

            {events.length === 0 && (
              <tr>
                <td colSpan="5">No activity recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
