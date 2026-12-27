import { useEffect, useEffectEvent } from 'react'
import ProfilePhoto from '../../components/ProfilePhoto.jsx'
import ProfileHistory from './ProfileHistory.jsx'

const withUnit = (value, unit) => (value ? `${value} ${unit}` : null)

function getDetails(profile) {
  return [
    ['Age', profile.age],
    ['Height', withUnit(profile.height_cm, 'cm')],
    ['Weight', withUnit(profile.weight_kg, 'kg')],
    ['Risk level', profile.risk_level],
    ['Location', profile.location],
    ['Warning category', profile.warning_category],
    ['Alert status', profile.alert_status],
    ['Latitude', profile.latitude],
    ['Longitude', profile.longitude],
    ['Last incident date', profile.last_recorded_incident_date],
    ['Publication status', profile.published ? 'Published' : 'Unpublished'],
  ]
}

export default function ProfileCard({ profile, onEdit, onClose }) {
  const name = `${profile.first_name} ${profile.last_name}`
  const photo = profile.avatar
  const close = useEffectEvent(onClose)

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [])

  return (
    <div className="admin-profile-overlay">
      <section className="admin-profile-card" role="dialog" aria-modal="true" aria-label={name}>
        <button
          type="button"
          className="admin-profile-close"
          aria-label="Close profile"
          autoFocus
          onClick={onClose}
        >
          ×
        </button>

        <div className="admin-profile-cover">
          {photo ? (
            <ProfilePhoto className="admin-profile-photo" src={photo} name={name} />
          ) : (
            <div className="admin-profile-placeholder">
              <span>
                {profile.first_name?.charAt(0)}
                {profile.last_name?.charAt(0)}
              </span>
            </div>
          )}

          <p className="admin-eyebrow">PROFILE</p>
          <h2>{name}</h2>
          <p>{profile.profile_code || 'Profile'}</p>
          <span className="admin-profile-location">
            {profile.location || 'Location not specified'}
          </span>
        </div>

        <div className="admin-profile-card-content">
          <h3>Profile information</h3>

          <div className="admin-profile-detail-grid">
            {getDetails(profile).map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value === 0 ? 0 : value || 'Not specified'}</strong>
              </div>
            ))}
          </div>

          <div className="admin-profile-description">
            <h3>Scenario description</h3>
            <p>{profile.modus_operandi || 'No description provided.'}</p>
          </div>

          <ProfileHistory key={`${profile.id}:${profile.published}`} profileId={profile.id} />

          <div className="admin-form-actions">
            <button type="button" onClick={onEdit}>
              Edit profile
            </button>

            <button type="button" className="admin-cancel" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
