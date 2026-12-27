import ProfilePhoto from '../../components/ProfilePhoto.jsx'
import './profile-details.css'

const incidentDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatIncidentDate(value) {
  if (!value) return 'No date recorded'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'No date recorded'
    : incidentDateFormatter.format(date)
}

export default function ProfileDetails({ profile, onClose }) {
  if (!profile) return null

  const fullName = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .join(' ')

  const profileNumber = profile.id.split('-').at(-1)

  return (
    <section className="profile-details" aria-labelledby="profile-details-title">
      <div className="profile-details__header">
        {profile.avatar ? (
          <ProfilePhoto className="profile-details__avatar" src={profile.avatar} name={fullName || profile.id} />
        ) : (
          <div className="profile-details__avatar" aria-hidden="true">{profileNumber}</div>
        )}

        <div className="profile-details__identity">
          <h3 id="profile-details-title">{fullName || profile.id}</h3>
          <p>
            {fullName ? `${profile.id} · ` : ''}
            Map profile
          </p>
          <span className="profile-details__fictional-badge">Fictional Profile</span>
        </div>

        <button
          type="button"
          className="profile-details__close"
          aria-label="Close profile details"
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <dl className="profile-details__facts">
        <div>
          <dt>Age</dt>
          <dd>{profile.age ?? 'Not recorded'}</dd>
        </div>

        <div>
          <dt>Height</dt>
          <dd>
            {profile.heightCm != null ? `${profile.heightCm} cm` : 'Not recorded'}
          </dd>
        </div>

        <div>
          <dt>Weight</dt>
          <dd>
            {profile.weightKg != null ? `${profile.weightKg} kg` : 'Not recorded'}
          </dd>
        </div>
      </dl>

      <dl className="profile-details__records">
        <div>
          <dt>Location</dt>
          <dd>{profile.location || 'Map marker'}</dd>
        </div>

        <div>
          <dt>Description</dt>
          <dd>{profile.modusOperandi || 'No details recorded'}</dd>
        </div>

        <div>
          <dt>Last Recorded Incident</dt>
          <dd>{formatIncidentDate(profile.lastRecordedIncidentDate)}</dd>
        </div>
      </dl>
    </section>
  )
}
