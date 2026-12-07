export default function ProfileDetails({ profile, onClose }) {
  if (!profile) return null

  return (
    <section aria-labelledby="profile-details-title">
      <h3 id="profile-details-title">{profile.id}</h3>
      <p>Age: {profile.age}</p>
      <p>Fictional profile · Demo location</p>
      <button type="button" onClick={onClose}>
        Close details
      </button>
    </section>
  )
}