
import { useEffect,useRef, useState } from 'react'
import './admin.css'
import HumanSupportAdmin from './HumanSupportAdmin'

const API = '/api'

const emptyForm = {
  firstName: '',
  lastName: '',
  age: '',
  heightCm: '',
  weightKg: '',
  location: '',
  latitude: '',
  longitude: '',
  modusOperandi: '',
  lastRecordedIncidentDate: '',
  warningCategory: 'Simulated example',
  riskLevel: 'medium',
  alertStatus: 'demo',
  image_url: '',
  avatar: '',
}

const eventLabels = {
  user_login: 'User Login',
  user_logout: 'User Logout',
  user_register: 'User Registration',
  profile_view: 'Profile Viewed',
  zone_view: 'Zone Viewed',
  map_opened: 'Map Opened',
  support_opened: 'Silent Support Opened',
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

  const [showForm, setShowForm] = useState(false)
  const [editingProfile, setEditingProfile] = useState(null)
  const [viewingProfile, setViewingProfile] = useState(null)
  const [formData, setFormData] = useState({ ...emptyForm })
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const formRef = useRef(null)

useEffect(() => {
  if (showForm && formRef.current) {
    formRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}, [showForm])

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

  function openCreateForm() {
    setViewingProfile(null)
    setEditingProfile(null)
    setFormData({ ...emptyForm })
    setShowForm(true)
    setError('')
  }

  function openEditForm(profile) {
    setViewingProfile(null)
    setEditingProfile(profile)

    const photo = profile.image_url || profile.avatar || ''

    setFormData({
      firstName: profile.first_name || '',
      lastName: profile.last_name || '',
      age: profile.age ?? '',
      heightCm: profile.height_cm ?? '',
      weightKg: profile.weight_kg ?? '',
      location: profile.location || '',
      latitude: profile.latitude ?? '',
      longitude: profile.longitude ?? '',
      modusOperandi: profile.modus_operandi || profile.bio || '',
      lastRecordedIncidentDate: profile.last_recorded_incident_date || '',
      warningCategory: profile.warning_category || 'Simulated example',
      riskLevel: profile.risk_level || 'medium',
      alertStatus: profile.alert_status || 'demo',
      image_url: photo,
      avatar: photo,
    })

    setShowForm(true)
    setError('')
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('The photo must be smaller than 5 MB.')
      event.target.value = ''
      return
    }

    setUploadingPhoto(true)
    setError('')

    const uploadData = new FormData()
    uploadData.append('photo', file)

    try {
      const response = await fetch(`${API}/admin/upload-photo`, {
        method: 'POST',
        credentials: 'include',
        body: uploadData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not upload photo.')
      }

      setFormData((current) => ({
        ...current,
        image_url: data.imageUrl,
        avatar: data.imageUrl,
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploadingPhoto(false)
      event.target.value = ''
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    setError('')

    if (uploadingPhoto) {
      setError('Please wait until the photo upload finishes.')
      return
    }

    const payload = {
      ...formData,
      age: formData.age === '' ? null : Number(formData.age),
      heightCm: formData.heightCm === '' ? null : Number(formData.heightCm),
      weightKg: formData.weightKg === '' ? null : Number(formData.weightKg),
      latitude: formData.latitude === '' ? null : Number(formData.latitude),
      longitude: formData.longitude === '' ? null : Number(formData.longitude),
      image_url: formData.image_url,
      avatar: formData.image_url,
    }

    try {
      const response = await fetch(
        editingProfile
          ? `${API}/admin/profiles/${editingProfile.id}`
          : `${API}/admin/profiles`,
        {
          method: editingProfile ? 'PUT' : 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not save demo profile.')
      }

      if (editingProfile) {
        setProfiles((current) =>
          current.map((profile) =>
            profile.id === editingProfile.id ? data.profile : profile,
          ),
        )
      } else {
        setProfiles((current) => [...current, data.profile])
      }

      setShowForm(false)
      setEditingProfile(null)
      setFormData({ ...emptyForm })
    } catch (err) {
      setError(err.message)
    }
  }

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

      setViewingProfile((current) =>
        current?.id === profile.id
          ? { ...current, published: !profile.published }
          : current,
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

      setViewingProfile(null)
    } catch (err) {
      setError(err.message)
    }
  }

  function updateFormField(field, value) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }))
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
          ['support', 'Human Support'],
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

          <button className="admin-add" onClick={openCreateForm}>
            + Add demo profile
          </button>

          {showForm && (
            <form ref={formRef} className="admin-form" onSubmit={saveProfile}>
              <h3>
                {editingProfile ? 'Edit demo profile' : 'Add demo profile'}
              </h3>

              <div className="admin-photo-upload">
                <label htmlFor="profile-photo">Profile photo</label>
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  disabled={uploadingPhoto}
                />

                <p className="admin-photo-help">
                  Choose an image from your computer. Maximum size: 5 MB.
                </p>

                {uploadingPhoto && <p>Uploading photo...</p>}

                {formData.image_url && (
                  <div className="admin-photo-preview">
                    <img
                      src={formData.image_url}
                      alt="Selected fictional demo profile"
                    />
                  </div>
                )}
              </div>

              <div className="admin-form-grid">
                <label>
                  First name
                  <input
                    required
                    value={formData.firstName}
                    onChange={(e) =>
                      updateFormField('firstName', e.target.value)
                    }
                  />
                </label>

                <label>
                  Last name
                  <input
                    required
                    value={formData.lastName}
                    onChange={(e) =>
                      updateFormField('lastName', e.target.value)
                    }
                  />
                </label>

                <label>
                  Age
                  <input
                    type="number"
                    min="0"
                    value={formData.age}
                    onChange={(e) => updateFormField('age', e.target.value)}
                  />
                </label>

                <label>
                  Height (cm)
                  <input
                    type="number"
                    min="1"
                    value={formData.heightCm}
                    onChange={(e) =>
                      updateFormField('heightCm', e.target.value)
                    }
                  />
                </label>

                <label>
                  Weight (kg)
                  <input
                    type="number"
                    min="1"
                    value={formData.weightKg}
                    onChange={(e) =>
                      updateFormField('weightKg', e.target.value)
                    }
                  />
                </label>

                <label>
                  Location
                  <input
                    value={formData.location}
                    onChange={(e) =>
                      updateFormField('location', e.target.value)
                    }
                  />
                </label>

                <label>
                  Latitude
                  <input
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) =>
                      updateFormField('latitude', e.target.value)
                    }
                  />
                </label>

                <label>
                  Longitude
                  <input
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) =>
                      updateFormField('longitude', e.target.value)
                    }
                  />
                </label>

                <label>
                  Last incident date
                  <input
                    type="date"
                    value={formData.lastRecordedIncidentDate}
                    onChange={(e) =>
                      updateFormField(
                        'lastRecordedIncidentDate',
                        e.target.value,
                      )
                    }
                  />
                </label>

                <label>
                  Warning category
                  <input
                    value={formData.warningCategory}
                    onChange={(e) =>
                      updateFormField('warningCategory', e.target.value)
                    }
                  />
                </label>

                <label>
                  Risk level
                  <select
                    value={formData.riskLevel}
                    onChange={(e) =>
                      updateFormField('riskLevel', e.target.value)
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>

                <label>
                  Alert status
                  <input
                    value={formData.alertStatus}
                    onChange={(e) =>
                      updateFormField('alertStatus', e.target.value)
                    }
                  />
                </label>
              </div>

              <label className="admin-form-description">
                Demo scenario description
                <textarea
                  rows="4"
                  value={formData.modusOperandi}
                  onChange={(e) =>
                    updateFormField('modusOperandi', e.target.value)
                  }
                />
              </label>

              <div className="admin-form-actions">
                <button type="submit" disabled={uploadingPhoto}>
                  {uploadingPhoto
                    ? 'Uploading photo...'
                    : editingProfile
                      ? 'Save changes'
                      : 'Create profile'}
                </button>

                <button
                  type="button"
                  className="admin-cancel"
                  onClick={() => {
                    setShowForm(false)
                    setEditingProfile(null)
                    setFormData({ ...emptyForm })
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {viewingProfile && (
            <div className="admin-profile-overlay">
              <section className="admin-profile-card">
                <button
                  type="button"
                  className="admin-profile-close"
                  aria-label="Close profile"
                  onClick={() => setViewingProfile(null)}
                >
                  ×
                </button>

                <div className="admin-profile-cover">
                  {viewingProfile.image_url || viewingProfile.avatar ? (
                    <img
                      className="admin-profile-photo"
                      src={viewingProfile.image_url || viewingProfile.avatar}
                      alt="Fictional demo profile"
                    />
                  ) : (
                    <div className="admin-profile-placeholder">
                      <span>
                        {viewingProfile.first_name?.charAt(0)}
                        {viewingProfile.last_name?.charAt(0)}
                      </span>
                    </div>
                  )}

                  <p className="admin-eyebrow">FICTIONAL DEMO PROFILE</p>
                  <h2>
                    {viewingProfile.first_name} {viewingProfile.last_name}
                  </h2>
                  <p>{viewingProfile.profile_code || 'Demo profile'}</p>
                  <span className="admin-profile-location">
                    {viewingProfile.location || 'Location not specified'}
                  </span>
                </div>

                <div className="admin-profile-card-content">
                  <h3>Profile information</h3>

                  <div className="admin-profile-detail-grid">
                    <div>
                      <span>Age</span>
                      <strong>{viewingProfile.age ?? 'Not specified'}</strong>
                    </div>

                    <div>
                      <span>Height</span>
                      <strong>
                        {viewingProfile.height_cm
                          ? `${viewingProfile.height_cm} cm`
                          : 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Weight</span>
                      <strong>
                        {viewingProfile.weight_kg
                          ? `${viewingProfile.weight_kg} kg`
                          : 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Risk level</span>
                      <strong>
                        {viewingProfile.risk_level || 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>
                        {viewingProfile.location || 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Warning category</span>
                      <strong>
                        {viewingProfile.warning_category || 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Alert status</span>
                      <strong>
                        {viewingProfile.alert_status || 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Latitude</span>
                      <strong>
                        {viewingProfile.latitude ?? 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Longitude</span>
                      <strong>
                        {viewingProfile.longitude ?? 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Last incident date</span>
                      <strong>
                        {viewingProfile.last_recorded_incident_date ||
                          'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Publication status</span>
                      <strong>
                        {viewingProfile.published ? 'Published' : 'Unpublished'}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-profile-description">
                    <h3>Demo scenario description</h3>
                    <p>
                      {viewingProfile.modus_operandi ||
                        viewingProfile.bio ||
                        'No description provided.'}
                    </p>
                  </div>

                  <div className="admin-notice">
                    Fictional demonstration data only. This profile does not
                    represent a real person or a verified threat.
                  </div>

                  <div className="admin-form-actions">
                    <button
                      type="button"
                      onClick={() => openEditForm(viewingProfile)}
                    >
                      Edit profile
                    </button>

                    <button
                      type="button"
                      className="admin-cancel"
                      onClick={() => setViewingProfile(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Age</th>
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
                      <button
                        type="button"
                        className="admin-view"
                        onClick={() => setViewingProfile(profile)}
                      >
                        {profile.first_name} {profile.last_name} <span>↗</span>
                      </button>
                    </td>

                    <td>{profile.age ?? 'Not specified'}</td>
                    <td>{profile.location || 'Not specified'}</td>
                    <td>{profile.risk_level || 'Not specified'}</td>

                    <td>
                      {profile.published ? 'Published' : 'Unpublished'}
                    </td>

                    <td>
                      <button onClick={() => updatePublication(profile)}>
                        {profile.published ? 'Unpublish' : 'Publish'}
                      </button>

                      <button onClick={() => openEditForm(profile)}>
                        Edit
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

                {profiles.length === 0 && (
                  <tr>
                    <td colSpan="7">No demo profiles found.</td>
                  </tr>
                )}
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

              <td>{event.created_at}</td>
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
)}

      {activeTab === 'support' && (
  <HumanSupportAdmin user={user} />
)}
    </main>
  )
}
