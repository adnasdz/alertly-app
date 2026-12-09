import ProfileDetails from './ProfileDetails.jsx'

export default function ProfilesPanel({
  visibleProfiles,
  selectedProfile,
  setSelectedProfileId,
  query,
  setQuery,
  onlyWithinRadius,
  setOnlyWithinRadius,
  showDemoZones,
  setShowDemoZones,
}) {
  return (
    <aside className="profiles-panel" aria-labelledby="profiles-title">
        <div className="profiles-panel__header">
          <h2 id="profiles-title">Demo Profiles</h2>
          <span className="profiles-panel__count" aria-live="polite">
            {visibleProfiles.length}
            <span className="profiles-panel__sr-only"> profiles shown</span>
          </span>
        </div>
  
        <input
          className="profiles-panel__search"
          type="search"
          aria-label="Search by profile ID"
          placeholder="Search by profile ID"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
  
        <label className="profiles-panel__radius-filter">
          <input
            type="checkbox"
            checked={onlyWithinRadius}
            onChange={(event) => setOnlyWithinRadius(event.target.checked)}
          />
          Within alert radius
        </label>
  
        <label className="profiles-panel__radius-filter">
    <input
      type="checkbox"
      checked={showDemoZones}
      onChange={(event) => setShowDemoZones(event.target.checked)}
    />
    Show potentially unsafe areas
  </label>
  
        {visibleProfiles.length === 0 ? (
          <p className="profiles-panel__empty">
            {onlyWithinRadius
              ? 'No matching profiles within the alert radius.'
              : 'No profiles match your search.'}
          </p>
        ) : (
          <ul>
            {visibleProfiles.map(({ profile, distance }) => (
              <li key={profile.id}>
                <button
                  type="button"
                  aria-pressed={selectedProfile?.id === profile.id}
                  onClick={() => setSelectedProfileId(profile.id)}
                >
                  <span className="profile-row__dot" aria-hidden="true" />
                  <strong>{profile.id}</strong>
                  <span className="profile-row__age">
                    {Math.round(distance)} m
                  </span>
                  <span className="profile-row__arrow" aria-hidden="true">
                    ›
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
  
        <ProfileDetails
          profile={selectedProfile}
          onClose={() => setSelectedProfileId(null)}
        />
  
        <p className="demo-data-note">
          Student prototype · Fictional data
        </p>
      </aside>
  )
}