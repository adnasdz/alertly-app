import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button.jsx'
import { sarajevoLandmarks } from '../data/sarajevoLandmarks.js'
import styles from './RoutePlanner.module.css'

function searchKey(text) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function difference(value, unit) {
  return `${value > 0 ? '+' : ''}${value} ${unit}`
}

function RouteResult({ planner, onFinish }) {
  const { result, selection, setSelection } = planner
  const { shortest, avoiding, identical, profileCount } = result
  const heading = useRef(null)

  useEffect(() => {
    heading.current?.focus()
  }, [result])

  return (
    <section className={styles.result} aria-labelledby="walking-result-title">
      <h3 id="walking-result-title" ref={heading} tabIndex={-1}>Walking routes</h3>
      {(identical ? ['shortest'] : ['shortest', 'avoiding']).map((key) => {
        const route = result[key]
        const seconds = Math.round(route.seconds - shortest.seconds)
        const meters = Math.round((route.kilometers - shortest.kilometers) * 1000)
        return (
          <Button key={key} className={styles.choice} aria-pressed={selection === key}
            onClick={() => setSelection(key)}>
            <strong style={{ color: key === 'shortest' ? 'var(--blue)' : 'var(--mint)' }}>
              {key === 'shortest' ? 'Shortest Route' : 'Profile-Avoiding Route'}
            </strong>
            <span>~{Math.max(1, Math.round(route.seconds / 60))} min · {route.kilometers.toFixed(3)} km</span>
            <span>Fictional areas encountered: {route.areas.length}</span>
            <small>vs shortest: {Math.abs(seconds) < 60 ? difference(seconds, 's') : difference(Math.round(seconds / 60), 'min')} · {difference(meters, 'm')}</small>
          </Button>
        )
      })}
      {identical && <p>Both choices match. {profileCount
        ? 'The shortest route already encounters the fewest areas among the routes found.'
        : 'There are no published profiles to avoid.'}</p>}
      {avoiding.areas.length > 0 && <p role="status">Complete avoidance was unavailable. Even the best match still crosses {avoiding.areas.length} fictional profile {avoiding.areas.length === 1 ? 'area' : 'areas'}.</p>}
      {shortest.startAreas.length > 0 && <p>Your selected start is inside a profile area.</p>}
      {shortest.destinationAreas.length > 0 && <p>Your selected destination is inside a profile area.</p>}
      <p className={styles.note}>Solid line = selected route. Orange dashes mark crossings. Fictional profiles cannot predict real-world safety.</p>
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

      {result && <RouteResult planner={planner} onFinish={onFinish} />}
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
