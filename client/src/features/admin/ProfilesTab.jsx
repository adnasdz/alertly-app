import { useState } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import { adminRequest } from './adminApi.js'
import ProfileCard from './ProfileCard.jsx'
import ProfileForm from './ProfileForm.jsx'

const fullName = (profile) => `${profile.first_name} ${profile.last_name}`

export default function ProfilesTab({ profiles, setProfiles, onError, onSuccess }) {
  const [profileSearch, setProfileSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewingId, setViewingId] = useState(null)
  /* null, or { key, profile }. A new key starts the form again with fresh values. */
  const [form, setForm] = useState(null)
  const [deletingProfile, setDeletingProfile] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const viewingProfile = profiles.find((profile) => profile.id === viewingId)
  const search = profileSearch.trim().toLowerCase()
  const visibleProfiles = profiles.filter((profile) => {
    if (statusFilter !== 'all' && Boolean(profile.published) !== (statusFilter === 'published')) return false
    return [profile.profile_code, profile.first_name, profile.last_name, profile.location]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(search)
  })

  function clearMessages() {
    onError('')
    onSuccess('')
  }

  function openForm(profile = null) {
    clearMessages()
    setViewingId(null)
    setForm((current) => ({ key: (current?.key ?? 0) + 1, profile }))
  }

  function replaceProfile(updated) {
    setProfiles((current) => current.map((item) => (item.id === updated.id ? updated : item)))
  }

  function handleSaved(saved) {
    if (form.profile) replaceProfile(saved)
    else setProfiles((current) => [saved, ...current])

    onSuccess(form.profile ? 'Changes saved.' : 'Profile created. Publish it when it is ready for users.')
    setForm(null)
  }

  async function updatePublication(profile) {
    clearMessages()

    try {
      const data = await adminRequest(`/admin/profiles/${profile.id}/publish`, {
        method: 'PATCH',
        body: { published: !profile.published },
      })
      replaceProfile(data.profile)
      onSuccess(`${fullName(profile)} is ${profile.published ? 'hidden from users' : 'now visible to users'}.`)
    } catch (error) {
      onError(error.message)
    }
  }

  async function deleteProfile() {
    const profile = deletingProfile
    clearMessages()
    setDeleteBusy(true)

    try {
      await adminRequest(`/admin/profiles/${profile.id}`, { method: 'DELETE' })
      setProfiles((current) => current.filter((item) => item.id !== profile.id))
      setViewingId(null)
      setForm((current) => (current?.profile?.id === profile.id ? null : current))
      onSuccess(`${fullName(profile)} was deleted.`)
    } catch (error) {
      onError(error.message)
    } finally {
      setDeleteBusy(false)
      setDeletingProfile(null)
    }
  }

  return (
    <section>
      <h2>Profiles</h2>
      <p>Manage profiles and their publication status.</p>

      <button className="admin-add" onClick={() => openForm()}>
        + Add profile
      </button>

      {deletingProfile && (
        <ConfirmDialog
          title="Delete this profile?"
          text={`${fullName(deletingProfile)} (${deletingProfile.profile_code || deletingProfile.id}) will be removed for all users. This cannot be undone.`}
          confirmLabel="Yes, delete"
          busy={deleteBusy}
          onConfirm={deleteProfile}
          onCancel={() => setDeletingProfile(null)}
        />
      )}

      {form && (
        <ProfileForm
          key={form.key}
          profile={form.profile}
          onSaved={handleSaved}
          onCancel={() => setForm(null)}
          onError={(message) => {
            onSuccess('')
            onError(message)
          }}
        />
      )}

      {viewingProfile && (
        <ProfileCard
          key={viewingProfile.id}
          profile={viewingProfile}
          onEdit={() => openForm(viewingProfile)}
          onClose={() => setViewingId(null)}
        />
      )}

      <div className="admin-filters">
        <label>
          Search
          <input
            type="search"
            value={profileSearch}
            placeholder="Name, code or location"
            onChange={(event) => setProfileSearch(event.target.value)}
          />
        </label>
        <label>
          Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
          </select>
        </label>
        <p role="status">{visibleProfiles.length} of {profiles.length} profiles</p>
      </div>

      <div className="admin-table-wrapper" tabIndex={0} role="region" aria-label="Profiles">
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
            {visibleProfiles.map((profile) => (
              <tr key={profile.id}>
                <td>{profile.profile_code || profile.id}</td>

                <td>
                  <button
                    type="button"
                    className="admin-view"
                    onClick={() => setViewingId(profile.id)}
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

                  <button onClick={() => openForm(profile)}>
                    Edit
                  </button>

                  <button
                    className="admin-delete"
                    onClick={() => setDeletingProfile(profile)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {visibleProfiles.length === 0 && (
              <tr>
                <td colSpan="7">
                  {profiles.length === 0
                    ? 'No profiles yet. Use Add profile to create the first one.'
                    : 'No profiles match your search and status filter.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
