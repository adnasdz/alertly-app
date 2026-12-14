
import { useEffect, useState } from 'react'
import './admin.css'

const API = '/api'

export default function AdminDashboard({ user, onLogout }) {
  const [statistics, setStatistics] = useState({
    totalUsers: 0,
    totalProfiles: 0,
    totalZones: 0,
    totalEvents: 0,
  })

  const [profiles, setProfiles] = useState([])
  const [users, setUsers] = useState([])
  const [events, setEvents] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        const requests = await Promise.all([
          fetch(`${API}/analytics/summary`, {
            credentials: 'include',
          }),
          fetch(`${API}/analytics/events`, {
            credentials: 'include',
          }),
          fetch(`${API}/admin/profiles`, {
            credentials: 'include',
          }),
          fetch(`${API}/admin/users`, {
            credentials: 'include',
          }),
        ])

        const results = await Promise.all(
          requests.map(async (response) => {
            const data = await response.json()

            if (!response.ok) {
              throw new Error(data.error || 'Failed to load dashboard.')
            }

            return data
          }),
        )

        setStatistics(results[0].statistics || {})
        setEvents(results[1].events || [])
        setProfiles(results[2].profiles || [])
        setUsers(results[3].users || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  async function updatePublication(profile) {
    try {
      const response = await fetch(
        `${API}/admin/profiles/${profile.id}/publish`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ published: !profile.published }),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not update publication.')
      }

      setProfiles((current) =>
        current.map((item) =>
          item.id === profile.id
            ? { ...item, published: !profile.published }
            : item,
        ),
      )
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteProfile(profile) {
    const confirmed = window.confirm(
      `Delete fictional demo profile ${profile.profile_code || profile.id}?`,
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API}/admin/profiles/${profile.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not delete profile.')
      }

      setProfiles((current) =>
        current.filter((item) => item.id !== profile.id),
      )
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) {
    return <main className="admin-dashboard">Loading admin dashboard...</main>
  }

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">ALERTLY / ADMINISTRATION</p>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.name || user?.email}</p>
        </div>

        <button className="admin-logout" onClick={onLogout}>
          Sign out
        </button>
      </header>

      <div className="admin-notice">
        Fictional demonstration data only. Profiles do not represent real
        people or verified threats.
      </div>

      {error && <p className="admin-error">{error}</p>}

      <nav className="admin-tabs">
        {[
          ['overview', 'Overview'],
          ['profiles', 'Demo profiles'],
          ['users', 'Users'],
          ['activity', 'Activity'],
        ].map(([tab, label]) => (
          <button
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <section>
          <h2>System overview</h2>

          <div className="admin-stat-grid">
            {[
              ['Users', statistics.totalUsers],
              ['Demo profiles', statistics.totalProfiles],
              ['Zones', statistics.totalZones],
              ['Events', statistics.totalEvents],
            ].map(([label, value]) => (
              <article className="admin-stat-card" key={label}>
                <p>{label}</p>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'profiles' && (
        <section>
          <h2>Fictional demo profiles</h2>
          <p>Manage demonstration records and their publication status.</p>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((profile) => (
                  <tr key={profile.id}>
                    <td>{profile.profile_code || profile.id}</td>
                    <td>
                      {profile.first_name} {profile.last_name}
                    </td>
                    <td>{profile.location || 'Not specified'}</td>
                    <td>{profile.risk_level || 'Not specified'}</td>
                    <td>
                      {profile.published ? 'Published' : 'Unpublished'}
                    </td>
                    <td>
                      <button
                        onClick={() => updatePublication(profile)}
                      >
                        {profile.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="admin-delete"
                        onClick={() => deleteProfile(profile)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'users' && (
        <section>
          <h2>Registered users</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>{item.role}</td>
                    <td>{item.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'activity' && (
        <section>
          <h2>Recent activity</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>User</th>
                  <th>Details</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>{event.event_type}</td>
                    <td>{event.user_name || 'Unknown'}</td>
                    <td>{event.event_data || '-'}</td>
                    <td>{event.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}
