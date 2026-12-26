import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/ui/Button.jsx'

function countdown(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

// Mounted once per authenticated user. No storage, location access or notifications.
export default function JourneyCheckIn({ dialog, legend, discreet, onHelp }) {
  const [arrival, setArrival] = useState(null)
  const [remaining, setRemaining] = useState(0)
  const [error, setError] = useState('')
  const overdue = arrival !== null && remaining === 0

  useEffect(() => {
    if (!arrival || overdue) return
    function refresh() {
      setRemaining(Math.max(0, Math.ceil((arrival - Date.now()) / 1000)))
    }
    const timer = setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [arrival, overdue])

  useEffect(() => {
    if (discreet) dialog.current.close()
    else if (overdue && !dialog.current.open) dialog.current.showModal()
  }, [overdue, discreet, dialog])

  function schedule(time) {
    const seconds = Math.ceil((time - Date.now()) / 1000)
    if (!(seconds > 0)) {
      setError('Choose a future arrival time.')
      return
    }
    setRemaining(seconds)
    setArrival(time)
    dialog.current.close()
  }

  function stop() {
    setArrival(null)
    dialog.current.close()
  }

  const indicator = arrival && (
    <Button icon="clock" className={legend ? 'journey-clock' : 'journey-clock floating'}
      data-overdue={overdue} onClick={() => dialog.current.showModal()}>
      {overdue ? 'Check-in overdue' : `Check-in · ${countdown(remaining)}`}
    </Button>
  )

  return (
    <>
      {legend ? createPortal(indicator, legend) : indicator}
      <dialog ref={dialog} className="map-dialog" aria-labelledby="journey-title" onClose={() => setError('')}>
        <h2 id="journey-title">Journey Check-In</h2>
        <p>Demo reminder in this tab only. No messages, location sharing, contact alerts or calls to emergency services. Reloading or signing out ends it.</p>
        {arrival ? (
          <>
            {overdue ? <h3 role="alert">Check-in overdue</h3> : <h3 role="timer">{countdown(remaining)} remaining</h3>}
            <p>Expected arrival: {new Date(arrival).toLocaleString()}</p>
            <div className="map-options">
              <Button onClick={stop}>I’ve arrived</Button>
              <Button onClick={() => schedule(Math.max(arrival, Date.now()) + 15 * 60000)}>Extend 15 min</Button>
              {overdue && <Button variant="primary" onClick={() => {
                dialog.current.close()
                onHelp()
              }}>Feeling Unsafe?</Button>}
              <Button onClick={stop}>Cancel check-in</Button>
            </div>
          </>
        ) : (
          <>
            <h3>Start a countdown</h3>
            <div className="map-options">
              {[15, 30, 60].map(minutes => (
                <Button key={minutes} onClick={() => schedule(Date.now() + minutes * 60000)}>{minutes} min</Button>
              ))}
            </div>
            <form onSubmit={event => {
              event.preventDefault()
              schedule(new Date(event.currentTarget.elements.arrival.value).getTime())
            }}>
              <label>Or set expected arrival <input name="arrival" type="datetime-local" required /></label>
              {error && <p role="alert">{error}</p>}
              <Button type="submit">Start check-in</Button>
            </form>
          </>
        )}
        <Button onClick={() => dialog.current.close()}>Close</Button>
      </dialog>
    </>
  )
}
