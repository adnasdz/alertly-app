
export default function ProfilesPanel({
  visibleProfiles,
  selectedProfile,
  setSelectedProfileId,
  query,
  setQuery,
  onlyWithinRadius,
  setOnlyWithinRadius,
}) {
  return (
    <aside className="profiles-panel" aria-labelledby="profiles-title">
      <div className="profiles-panel__header">
        <h2 id="profiles-title">Demo Profiles</h2>
        <span className="profiles-panel__count" aria-live="polite">
          {visibleProfiles.length}
          <span className="sr-only"> profiles shown</span>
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
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  textAlign: 'left',
                }}
              >
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={`Fictional demo profile ${profile.id}`}
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      background: '#46566d',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      flexShrink: 0,
                    }}
                  >
                    {profile.firstName?.[0] || '?'}
                  </span>
                )}

                <span style={{ flex: 1 }}>
                  <strong>{profile.id}</strong>
                  <br />
                  <span>
                    {profile.firstName} {profile.lastName}
                  </span>
                </span>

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

      <p className="demo-data-note">
        Student prototype · Fictional data
      </p>
    </aside>
  )
}
