import { useEffect, useState } from 'react'
import { StatusMessage } from '../../components/ui/StatusMessage.jsx'
import ActivityTab from './ActivityTab.jsx'
import { adminRequest } from './adminApi.js'
import AdminOverview from './AdminOverview.jsx'
import HumanSupportAdmin from './HumanSupportAdmin.jsx'
import ProfilesTab from './ProfilesTab.jsx'
import UsersTab from './UsersTab.jsx'
import './admin.css'

const TABS = [
  ['overview', 'Overview'],
  ['profiles', 'Profiles'],
  ['users', 'Users'],
  ['activity', 'Activity'],
  ['support', 'Human Support'],
]

const EMPTY_SUMMARY = {
  statistics: { totalUsers: 0, totalProfiles: 0, totalZones: 0, totalEvents: 0 },
  eventCounts: {},
  profileActivity: [],
}

const loadActivity = () =>
  Promise.all([adminRequest('/analytics/summary'), adminRequest('/analytics/events')])

export default function AdminDashboard({ user, onLogout }) {
  const [summary, setSummary] = useState(EMPTY_SUMMARY)
  const [events, setEvents] = useState([])
  const [profiles, setProfiles] = useState([])
  const [users, setUsers] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function showActivity([nextSummary, recent]) {
    setSummary(nextSummary)
    setEvents(recent.events)
  }

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [activity, profileData, userData] = await Promise.all([
          loadActivity(),
          adminRequest('/admin/profiles'),
          adminRequest('/admin/users'),
        ])
        showActivity(activity)
        setProfiles(profileData.profiles)
        setUsers(userData.users)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  async function openTab(tab) {
    setActiveTab(tab)
    setError('')
    setSuccess('')

    if (tab !== 'overview' && tab !== 'activity') return

    try {
      showActivity(await loadActivity())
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

      {error && <p className="admin-error" role="alert">{error}</p>}
      <StatusMessage message={success} type="good" />

      <nav className="admin-tabs" aria-label="Administration">
        {TABS.map(([tab, label]) => (
          <button
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            aria-current={activeTab === tab ? 'page' : undefined}
            onClick={() => openTab(tab)}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === 'overview' && <AdminOverview {...summary} profiles={profiles} />}

      {/* Stays mounted, so an unfinished form and the filters survive a tab change */}
      <div hidden={activeTab !== 'profiles'}>
        <ProfilesTab profiles={profiles} setProfiles={setProfiles} onError={setError} onSuccess={setSuccess} />
      </div>

      {activeTab === 'users' && <UsersTab users={users} />}
      {activeTab === 'activity' && <ActivityTab events={events} />}
      {activeTab === 'support' && <HumanSupportAdmin user={user} />}
    </main>
  )
}
