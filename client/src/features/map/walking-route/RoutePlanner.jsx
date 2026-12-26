import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button.jsx'
import { sarajevoLandmarks } from '../data/sarajevoLandmarks.js'
import styles from './RoutePlanner.module.css'

function searchKey(text) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function RouteResult({ result, onFinish }) {
  const heading = useRef(null)

  useEffect(() => {
    heading.current?.focus()
  }, [result])

  const minutes = Math.max(1, Math.round(result.seconds / 60))
  const distance = result.kilometers >= 1
    ? `${result.kilometers.toFixed(1)} km`
    : `${Math.round(result.kilometers * 1000)} m`

  return (
    <section className={styles.result} aria-labelledby="walking-result-title">
      <h3 id="walking-result-title" ref={heading} tabIndex={-1}>Walking route</h3>
      <p className={styles.metrics}><strong>{distance}</strong> · About <strong>{minutes} min</strong> on foot</p>
      <p>
        {result.profileCount === 0
          ? 'No published profiles were available to check, so there were no profile areas to avoid.'
          : result.areas.length
          ? `No route that avoids every profile area was found among the returned options. This fallback touches ${result.areas.length} ${result.areas.length === 1 ? 'area' : 'areas'}, outlined on the map. Orange dashes show any overlapping route sections.`
          : `The returned path avoids all ${result.profileCount} published profile areas at the ${result.radius} m radius.`}
      </p>
      {result.startAreas.length > 0 && <p>Your selected start is inside a profile area.</p>}
      {result.destinationAreas.length > 0 && <p>Your selected destination is inside a profile area.</p>}
      <p className={styles.note}>This route checks sample profile locations only. It is not a real-world safety assessment.</p>
      <div><Button className={styles.find} onClick={onFinish}>Finish</Button></div>
    </section>
  )
}

function RoutePoint({ point, label, planner }) {
  const [query, setQuery] = useState('')
  const input = useRef(null)
  const focusSearch = useRef(false)
  const selected = planner[point]
  const matches = sarajevoLandmarks.filter(({ name }) => searchKey(name).includes(searchKey(query)))

  useEffect(() => {
    if (!selected && focusSearch.current) {
      input.current?.focus()
      focusSearch.current = false
    }
  }, [selected])

  return (
    <fieldset className={styles.point}>
      <legend>{label}</legend>
      {selected ? (
        <>
          <p><strong>{selected.name}</strong></p>
          <Button onClick={() => {
            focusSearch.current = true
            setQuery('')
            planner.selectPoint(point, null)
          }}>
            Change {label.toLowerCase()}
          </Button>
        </>
      ) : (
        <>
          <label className="sr-only" htmlFor={`walking-${point}`}>Search for {label.toLowerCase()}</label>
          <input
            ref={input}
            id={`walking-${point}`}
            type="search"
            value={query}
            placeholder="Search Sarajevo landmarks"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query.trim() && (
            matches.length ? (
              <ul className={styles.matches} aria-label={`Matching landmarks for ${label.toLowerCase()}`}>
                {matches.map((place) => (
                  <li key={place.name}>
                    <Button onClick={() => { setQuery(''); planner.selectPoint(point, place) }}>
                      {place.name}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : <p>No matching landmark. You can still pick a point on the map.</p>
          )}
          <Button onClick={() => planner.setPicking(point)}>Choose {label.toLowerCase()} on map</Button>
        </>
      )}
    </fieldset>
  )
}

export default function RoutePlanner({ planner, radius, onClose, onFindRoute, onFinish, onRetryProfiles }) {
  const heading = useRef(null)
  const { start, destination, picking, result } = planner

  useEffect(() => {
    if (!picking) heading.current?.focus()
  }, [picking])

  return (
    <section className={styles.planner} id="walking-route-planner" hidden={Boolean(picking)} aria-labelledby="walking-planner-title">
      <header className={styles.header}>
        <h2 id="walking-planner-title" ref={heading} tabIndex={-1}>Find a Route</h2>
        <Button onClick={onClose}>Close</Button>
      </header>
      <p>Plan a walk in Sarajevo. Profile areas use your {radius} m alert radius.</p>

      {planner.profilesStatus === 'error' && (
        <div className={styles.dataError} role="alert">
          <p>Published profile data failed to load. A route cannot be checked for avoidance until it loads.</p>
          <Button onClick={onRetryProfiles}>Retry loading profiles</Button>
        </div>
      )}
      {planner.profilesStatus === 'loading' && (
        <p role="status" className={styles.status}>Loading published profiles before route calculation…</p>
      )}

      <form onSubmit={(event) => {
        event.preventDefault()
        if (start && destination && !planner.loading && planner.profilesStatus === 'ready') onFindRoute()
      }}>
        <RoutePoint point="start" label="Start" planner={planner} />
        <RoutePoint point="destination" label="Destination" planner={planner} />

        <Button
          type="button"
          onClick={planner.swapPoints}
          disabled={!start || !destination || planner.loading}
        >
          Swap start and destination
        </Button>

        <div className={styles.actions}>
          <Button className={styles.find} type="submit" disabled={!start || !destination || planner.loading || planner.profilesStatus !== 'ready'}>
            {planner.loading ? 'Finding route…' : 'Find Route'}
          </Button>
          {(start || destination) && <Button onClick={planner.resetPoints}>Clear route</Button>}
        </div>
        <div role="status" className={styles.status}>
          {planner.message || (planner.loading && 'Calculating a walking route…') || (result && 'Walking route ready.')}
        </div>
      </form>

      {result && <RouteResult result={result} onFinish={onFinish} />}
    </section>
  )
}

export function MapPointPicker({ point, message, onCancel }) {
  const cancelButton = useRef(null)
  useEffect(() => cancelButton.current?.focus(), [])

  return (
    <div className={styles.picker}>
      <span role="status">{message || `Select the ${point} on the map.`}</span>
      <Button ref={cancelButton} onClick={onCancel}>Cancel</Button>
    </div>
  )
}
