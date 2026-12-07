import { useState } from 'react'
import MapView from './features/map/MapView.jsx'
import { demoProfiles } from './features/map/demoProfiles.js'
import ProfileDetails from './features/map/ProfileDetails.jsx'

export default function App() {
  const [query, setQuery] = useState('')
  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const search = query.trim().toLowerCase()

  const visibleProfiles = demoProfiles.filter((profile) =>
    profile.id.toLowerCase().includes(search),
  )

  const selectedProfile = visibleProfiles.find(
  (profile) => profile.id === selectedProfileId,
)

  return (
    <main style={{ width: 'min(94vw, 1200px)', margin: '2rem auto' }}>
      <h1>Alertly.</h1>
      <p>Student prototype · All profiles and marker locations are fictional.</p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
        <section aria-label="Sarajevo map" style={{ flex: '3 1 420px', minWidth: 0 }}>
<MapView
  profiles={visibleProfiles}
  selectedProfile={selectedProfile}
  onSelectProfile={setSelectedProfileId}
/>
        </section>

        <aside style={{ flex: '1 1 220px' }}>
          <h2>Demo Profiles</h2>

          <label htmlFor="profile-search">Search by profile ID</label>
          <input
            id="profile-search"
            type="search"
            placeholder="e.g. ALT-002"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{ display: 'block', width: '100%', marginTop: '0.5rem' }}
          />

          <p aria-live="polite">{visibleProfiles.length} profiles shown</p>

          {visibleProfiles.length === 0 ? (
            <p>No profiles match your search.</p>
          ) : (
            <ul>
              {visibleProfiles.map((profile) => (
                <li key={profile.id}>
                  <button type="button" onClick={() => setSelectedProfileId(profile.id)}>
  {profile.id} · Age {profile.age}
</button>
                </li>
              ))}
            </ul>
          )}
          <ProfileDetails
  profile={selectedProfile}
  onClose={() => setSelectedProfileId(null)}
/>
        </aside>
      </div>
    </main>
  )
}